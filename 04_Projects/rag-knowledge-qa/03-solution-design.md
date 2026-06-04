---
title: "RAG知识问答 - 方案设计"
date: 2026-06-04
tags: [type/笔记, status/已完成, 项目/RAG知识问答]
project: rag-knowledge-qa
---

# 03 - 技术方案设计

## 1. 总体架构

```mermaid
graph TD
    subgraph 用户入口
        A1[Web 应用]
        A2[飞书/Slack Bot]
        A3[移动端]
        A4[API 接口]
    end

    subgraph 网关层
        B1[统一网关]
        B2[认证鉴权]
        B3[限流/熔断]
    end

    subgraph 检索服务
        C1[Query 理解]
        C2[混合检索]
        C3[重排序 Re-rank]
        C4[权限过滤]
    end

    subgraph 生成服务
        D1[Prompt 组装]
        D2[LLM 生成]
        D3[引用注入]
        D4[答案验证]
    end

    subgraph 数据处理管道
        E1[文档接入]
        E2[格式解析]
        E3[分块引擎]
        E4[Embedding]
        E5[质量检查]
    end

    subgraph 存储层
        F1[(向量数据库)]
        F2[(文档存储/对象存储)]
        F3[(元数据 DB)]
        F4[(Redis 缓存)]
    end

    subgraph 运营后台
        G1[知识库健康看板]
        G2[反馈标注平台]
        G3[Prompt 管理]
    end

    A1 --> B1
    A2 --> B1
    A3 --> B1
    A4 --> B1
    B1 --> B2 --> B3
    B3 --> C1

    C1 --> C2
    C2 --> F1
    C2 --> C4
    C4 --> F3
    C3 --> C4
    C4 --> D1

    D1 --> D2
    D2 --> D3
    D3 --> D4

    E1 --> E2 --> E3 --> E4 --> E5
    E5 --> F1
    E5 --> F2
    E5 --> F3

    D2 -.-> F4
    C3 -.-> F4

    G1 --> F1
    G2 --> D4
    G3 --> D1
```

## 2. 检索策略设计

### 2.1 混合检索架构

```
用户提问："用户服务部署流程是什么？"

        ┌──────────────────┐
        │    Query 理解      │
        │  查询改写+扩展      │
        └────────┬─────────┘
                 │
     ┌───────────┴───────────┐
     │                       │
     ▼                       ▼
┌──────────┐          ┌──────────────┐
│ 关键词检索 │          │  语义向量检索  │
│  BM25     │          │  Embedding   │
│ (Elastic) │          │ (Milvus/     │
│           │          │  Pinecone)   │
└─────┬─────┘          └──────┬───────┘
      │                       │
      │  Top 50 per method    │
      └───────────┬───────────┘
                  │
                  ▼
          ┌──────────────┐
          │  结果融合      │
          │  RRF(倒数排序  │
          │  融合)         │
          └──────┬───────┘
                 │
                 ▼
          ┌──────────────┐
          │  Re-rank      │
          │  Cross-encoder│
          │  精排 Top 10  │
          └──────┬───────┘
                 │
                 ▼
          ┌──────────────┐
          │  权限过滤      │
          │  基于用户部门   │
          │  和文档标签     │
          └──────┬───────┘
                 │
                 ▼
         返回 Top 5 相关片段
```

### 2.2 混合检索策略详解

| 检索方式 | 检索机制 | 优势 | 适用场景 |
|----------|---------|------|---------|
| **BM25 关键词** | 基于词频-逆文档频率的稀疏检索 | 精确匹配代码/API名/错误码 | "Error 503 怎么排查"、"POST /api/v2/users 参数" |
| **语义向量** | 基于 Embedding 的稠密检索 | 理解同义词和语义相似 | "怎么发布服务" vs "部署流程" |
| **混合融合(RRF)** | 两种检索结果加权融合排序 | 互补优势 | 绝大多数真实查询 |

**RRF 融合公式**：

```
RRF_score(d) = Σ 1/(k + rank_i(d))
其中 k=60（平滑参数），rank_i(d) 是文档 d 在第 i 个检索器中的排名
```

### 2.3 Query 理解预处理

```
原始查询："用户服务的发布流程"

1. 查询分类
   ├── 类型：操作流程类
   ├── 领域：DevOps/部署
   └── 紧急性：常规

2. 查询改写（生成 3 个变体）
   ├── "用户服务(user-service)的部署发布流程"
   ├── "user-service 如何上线部署"
   └── "发布 user-service 到生产环境的步骤"

3. 关键词提取
   └── ["用户服务", "user-service", "发布", "部署", "上线"]

4. 权限上下文（从用户身份注入）
   └── department=engineering, level=L3, clearance=internal
```

---

## 3. 分块策略设计

### 3.1 分块策略总览

| 文档类型 | 分块策略 | 块大小 | 重叠 | 说明 |
|----------|---------|--------|------|------|
| 技术文档/PRD | 语义分块 | 512 tokens | 64 tokens | 按章节标题分割 |
| API 文档 | 代码感知分块 | 1024 tokens | 128 tokens | 按函数/接口边界分割 |
| FAQ | 按 Q&A 对 | 自然边界 | 0 | 每个 Q&A 独立成块 |
| 故障工单 | 固定长度 | 512 tokens | 128 tokens | 保留完整的问题描述 |
| 流程规范 | 按步骤 | 自然边界 | 0 | 按编号步骤分割 |
| 会议纪要 | 固定长度 | 256 tokens | 64 tokens | 但确保完整段落 |
| 通用文档 | 递归分块 | 512 tokens | 64 tokens | 用 LangChain RecursiveCharacterTextSplitter |

### 3.2 分块实现细节

#### 方案A：技术文档语义分块

```
# 输入文档
## 1. 架构概述
架构概述内容...
## 2. 部署环境
### 2.1 硬件要求
硬件要求内容...
### 2.2 网络配置
网络配置内容...
## 3. 部署步骤
### 3.1 前置检查
前置检查内容...

# 分块结果
块1: [H2] 1. 架构概述 + 内容（~400 tokens）
块2: [H2] 2. 部署环境 [H3] 2.1 硬件要求 + 内容（~300 tokens）
块3: [H2] 2. 部署环境 [H3] 2.2 网络配置 + 内容（~350 tokens）
块4: [H2] 3. 部署步骤 [H3] 3.1 前置检查 + 内容（~450 tokens）
```

**规则**：
- 以 H2 为初始分割点
- 如果 H2 下内容超过 600 tokens，进一步按 H3 分割
- 每个块保留父级标题作为上下文

#### 方案B：API 文档代码感知分块

```
# 分割规则
1. 按函数/类/接口定义分割（检测 def/class/function/public interface 等）
2. 代码块和注释绑定，不单独分割
3. 参数表和返回值说明紧跟函数定义

# 块的 metadata 增强
{
  "chunk_id": "api_user_service_001",
  "source": "api-docs/user-service/openapi.yaml",
  "function_name": "createUser",
  "http_method": "POST",
  "endpoint": "/api/v2/users",
  "language": "yaml",
  "last_updated": "2024-03-15"
}
```

#### 方案C：FAQ Q&A 对分块

```
# 输入
Q: 为什么我的服务部署后无法访问？
A: 部署后需要检查以下配置...

# 分块结果
块: [FAQ] 为什么我的服务部署后无法访问？
    ├── Question: 完整问题文本
    ├── Answer: 完整答案文本
    └── Metadata: { type: "faq", topic: "deployment", product: "user-service" }
```

### 3.3 Metadata 增强规范

每个分块必须携带以下 Metadata：

```json
{
  "chunk_id": "唯一标识",
  "doc_id": "源文档ID",
  "source_system": "Confluence | GitLab | Feishu | Jira | ...",
  "source_url": "原始文档链接",
  "title": "文档标题",
  "content_type": "technical_doc | api_doc | faq | incident | process | meeting | general",
  "department": ["engineering", "devops"],
  "access_level": "public | internal | confidential",
  "created_at": "ISO8601",
  "updated_at": "ISO8601",
  "authors": ["author1", "author2"],
  "version": "1.2",
  "parent_headings": ["H1标题", "H2标题"],
  "quality_score": 4.2
}
```

---

## 4. 权限模型设计

### 4.1 权限架构

```
用户身份
    │
    ▼
┌──────────────┐
│ 从 SSO 获取：  │
│ - user_id    │
│ - department │
│ - role       │
│ - clearance  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ 权限映射      │
│              │
│ Dept → Tags  │
│ 研发→所有技术  │
│ 销售→公开+售前 │
│ 客服→公开+产品 │
│              │
│ Role → Level │
│ 员工→L2      │
│ TL→L3        │
│ VP→L4        │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ 查询时注入     │
│ WHERE access  │
│ _level <=    │
│ user.clearance│
│ AND (dept IN │
│ user.depts OR│
│ dept = '*')  │
└──────────────┘
```

### 4.2 权限等级定义

| 等级 | 标签 | 范围 | 示例文档 |
|------|------|------|---------|
| public | 🌍 | 全公司可见 | 产品说明书、公开API文档 |
| internal | 🔒 | 正式员工可见 | 技术设计文档、流程规范 |
| confidential | 🔐 | 按部门+职级可见 | 安全架构、未发布功能、客户合同 |
| restricted | 🚫 | 指定人员可见 | 薪酬方案、董事会材料 |

### 4.3 实现方式

**检索时过滤（推荐，MVP方案）**：
- 向量数据库检索 Top N → 根据用户权限过滤 → 返回可见结果
- 优点：实现简单
- 缺点：如果相关文档都在权限外，返回结果可能不足

**预过滤（V1.0 优化）**：
- 查询时注入权限条件，只检索用户可见的文档
- 优点：检索效率高
- 缺点：需要向量数据库支持过滤索引

---

## 5. 生成策略

### 5.1 Prompt 模板

```
System Prompt:
你是一个企业内部知识库助手。你的职责是基于企业内部文档来回答员工的问题。

## 回答规则
1. 只基于下方提供的"参考文档片段"来回答，不要使用你自己的知识
2. 如果参考文档中没有相关信息，直接说"根据现有知识库，我无法回答这个问题。建议你联系[相关部门/人员]"
3. 每个观点都要标注来源（格式：[来源: 文档标题, 章节])
4. 如果多个文档说法不一致，列出差异并建议以最新文档为准
5. 回答要简洁直接，不要添加无意义的礼貌用语

## 参考文档片段
{retrieved_chunks}

## 用户问题
{user_query}

## 回答格式
**答案：**
[核心答案]

**关键步骤/要点：**
1. ...
2. ...

**参考来源：**
- [文档标题](链接) - 章节:XX - 更新于:YYYY-MM-DD
- ...
```

### 5.2 答案验证机制

```
生成答案后：
1. 关键声明提取：用 NER + 规则提取答案中的关键声明
2. 来源验证：检查每个关键声明是否能在检索片段中找到支撑
3. 无支撑声明处理：
   ├── 如果无支撑声明占比 > 30%：标记"答案可信度：低"
   ├── 如果关键的步骤/数字无支撑：在答案中标注[需要核实]
   └── 全部有支撑：标记"答案可信度：高"
4. 生成置信度标签返回给前端展示
```

---

## 6. 技术选型建议

| 组件 | 推荐方案 | 备选方案 | 选型理由 |
|------|---------|---------|---------|
| 向量数据库 | Milvus | Pinecone(云) / Weaviate | 开源、性能好、支持过滤索引 |
| 关键词检索引擎 | Elasticsearch | OpenSearch | 成熟稳定、团队有运维经验 |
| Embedding 模型 | BGE-large-zh(1024d) | text-embedding-3-large | 中文效果好、可本地部署 |
| LLM | DeepSeek-V3 / GPT-4o | Claude 3.5 Sonnet | 成本与效果平衡 |
| Re-ranker | BGE-Reranker-large | Cohere Rerank(API) | 可本地部署、中文效果好 |
| 文档解析 | Unstructured + Marker | LlamaParse | 开源方案覆盖主要格式 |
| 后端框架 | Python FastAPI | - | AI生态完善、异步支持好 |
| 前端框架 | React + Next.js | - | 生态好、SSR 支持 |
| 消息队列 | Redis + Celery | RabbitMQ | 轻量、团队熟悉 |

---

## 7. 缓存策略

```
┌─────────────────────────────┐
│        缓存层级               │
├─────────────────────────────┤
│ L1: 答案缓存 (Redis)          │
│ Key: md5(query + user_dept) │
│ TTL: 1小时（高频问题）        │
│ 命中率目标: 20-30%           │
├─────────────────────────────┤
│ L2: Embedding 缓存 (Redis)   │
│ Key: md5(chunk_text)        │
│ TTL: 永久（文档更新时失效）    │
├─────────────────────────────┤
│ L3: Query 改写缓存 (Redis)   │
│ Key: md5(raw_query)         │
│ TTL: 24小时                 │
└─────────────────────────────┘
```
