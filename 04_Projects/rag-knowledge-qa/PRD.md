---
title: "RAG知识问答 - PRD"
date: 2026-06-04
tags: [type/笔记, status/已完成, 项目/RAG知识问答]
project: rag-knowledge-qa
---

# 企业知识库智能问答系统 - 产品需求文档 (PRD)

> **版本**: v1.0 | **作者**: PM Team | **日期**: 2026-06-02 | **状态**: 待评审

---

## 1. 产品概述

### 1.1 产品定位

面向企业内部（500-2000人规模）的 RAG（检索增强生成）知识库问答系统。员工用自然语言提问，系统从 Confluence、GitLab、飞书文档等企业知识源中检索相关内容，结合大模型生成准确、可溯源的答案。

**一句话价值**：将跨部门知识检索从"问人10分钟+翻文档20分钟"缩短到"提问10秒"。

### 1.2 目标用户

| 用户角色 | 人数(1000人规模) | 核心场景 | 关键需求 |
|----------|-----------------|---------|---------|
| 研发工程师 | ~300人 | 查API文档、架构设计、历史决策 | 答案准确性高、代码示例可复制 |
| SRE/运维 | ~50人 | 故障排查、Runbook查询、监控指标理解 | 速度快(秒级)、移动端可用 |
| 客服人员 | ~80人 | 产品功能说明、已知Bug查询、客户话术 | 可直接复制给客户、标准话术 |
| 销售/售前 | ~50人 | 技术方案、竞品对比、客户案例 | 信息准确、可转成客户沟通语言 |
| 产品经理 | ~40人 | 历史PRD、用户反馈、技术约束 | 跨文档关联、知识图谱 |
| 其他职能 | ~480人 | IT流程、HR制度、报销政策 | 流程准确、指引清晰 |

### 1.3 产品目标（OKR）

| 目标 | 关键结果 | 衡量方式 |
|------|---------|---------|
| 知识检索效率革命 | 员工单次知识检索耗时从平均12分钟降至3分钟以下 | 埋点数据对比 |
| 知识覆盖 | 覆盖企业90%以上的可回答高频问题 | 周度盲区扫描 |
| 答案质量 | 答案满意度(点赞率) ≥ 80% | 反馈数据 |
| 全员采纳 | 日均活跃用户 ≥ 300人（30%全员渗透率） | DAU统计 |

---

## 2. 功能需求

### 2.1 功能总览

```
P0 (MVP):
  F1 - 自然语言搜索问答
  F2 - 来源引用与溯源
  F3 - 用户反馈(点赞/点踩)

P1 (V1.0):
  F4 - 多轮对话
  F5 - 权限管控
  F6 - 管理后台(知识库健康度看板)
  F7 - 知识盲区发现

P2 (V1.5):
  F8 - 临时文件问答
  F9 - 知识关联推荐
  F10 - 客服标准话术生成
```

---

### F1: 自然语言搜索问答

#### 交互流程

```
[搜索首页]
  → 搜索框(居中, 大号, placeholder: "输入你的问题，比如：如何部署user-service到生产环境？")
  → 搜索框下方：快捷标签(NLP自动聚类上周热门问题Top 5)
  → 输入问题
    → 实时联想（基于历史成功查询，debounce 300ms）
    → 联想下拉列表展示：匹配的已解答问题 + [直接搜索"xxx"]
  → 提交搜索(Enter 或 点击搜索图标)

[答案页]
  → 顶部保留搜索框（可修改后重新搜索）
  → 加载态: 骨架屏 + "正在检索相关文档..."
    → 分步提示：
        🔍 正在理解你的问题...
        📚 正在检索相关文档 (已找到 N 篇)
        🧠 正在生成答案...
  → 答案区域:
    ┌──────────────────────────────────────┐
    │ **答案**                              │
    │ [Markdown渲染的答案正文]               │
    │                                      │
    │ 📊 答案可信度: ████████░░ 高(85%)     │
    │                                      │
    │ **参考来源**（点击展开/折叠）            │
    │ ┌────────────────────────────────┐   │
    │ │ 📄 [文档标题](链接)               │   │
    │ │    匹配段落: "...相关片段预览..."   │   │
    │ │    更新于: 2026-03-15            │   │
    │ │    相关性: ★★★★★                │   │
    │ ├────────────────────────────────┤   │
    │ │ 📄 [文档标题2](链接)              │   │
    │ │    ...                          │   │
    │ └────────────────────────────────┘   │
    │                                      │
    │ 👍 有帮助  👎 没帮助  📋 复制答案       │
    └──────────────────────────────────────┘

  → 侧边栏(桌面端)/底部面板(移动端):
    - "相关问题"推荐（基于相似查询）
    - "你可能还需要"（关联文档推荐）
```

#### 答案可信度计算

```
可信度 = (检索片段相关性均值 × 0.4) + (声明支撑率 × 0.4) + (文档新鲜度 × 0.2)

级别:
  ≥85%: 高可信度 🟢  "此答案有较充分的文档支撑"
  60-84%: 中可信度 🟡  "部分信息可能需要进一步确认"
  <60%: 低可信度 🔴  "建议查阅原始文档进行确认"
```

#### 状态矩阵

| 状态 | 触发条件 | UI表现 |
|------|---------|--------|
| **初始** | 进入首页 | 搜索框居中+热门问题标签，无答案区域 |
| **输入中** | 用户键入问题 | 实时联想下拉（300ms debounce），搜索按钮激活(输入≥2字) |
| **检索中** | 提交搜索 | 骨架屏+分步进度提示，搜索框保留可修改 |
| **答案就绪** | 生成完成 | 答案区域+来源列表+可信度+操作按钮 |
| **无结果** | 检索相关性<阈值 | 空状态插图+"知识库中暂未找到相关信息" + 建议(换个关键词/联系相关部门/提交知识需求) |
| **检索超时** | >15s未返回 | 提示"AI响应较慢"+[继续等待][取消]按钮 |
| **服务异常** | API错误 | 提示"服务暂时不可用"+[重试]按钮 |

#### 边界条件

| 场景 | 处理规则 |
|------|---------|
| 空输入提交 | 搜索按钮保持 disabled，输入框placeholder变为红色"请输入问题" |
| 输入纯空格/特殊符号 | 同空输入处理 |
| 查询文本>2000字 | 自动截断至前2000字，底部提示"问题较长，已截取前2000字。你可以上传文档获取更准确的分析"(引导到F8) |
| 检索到0个相关片段 | 展示无结果状态，记录盲区，引导用户提交知识需求 |
| 检索到片段但LLM无法生成答案 | 展示片段列表+"AI无法基于这些片段生成连贯答案，请你直接查看以下原始文档" |
| 查询包含SQL注入/脚本注入 | 后端做输入清洗，移除 `<script>` 标签和SQL关键字，正常处理文本部分 |
| 查询包含公司外部URL | 不阻止，但如果是钓鱼链接之类不处理，仅将URL作为普通文本检索 |

#### 验收标准

```
AC1: Given 用户在搜索框输入问题≥2字，When 按Enter，Then 展示检索进度并最终返回答案+来源
AC2: Given 知识库中有相关文档，When 用户提问，Then 答案中每个关键声明都有来源标注且可点击跳转原文
AC3: Given 知识库中无相关文档，When 用户提问，Then 展示空状态并记录知识盲区
AC4: Given 用户查询超过2000字，When 提交搜索，Then 截断至前2000字并提示截断信息
AC5: Given 检索服务超时(>15s)，When 等待超时，Then 展示超时提示并允许用户取消或继续等待
AC6: Given 用户输入含<script>标签，When 提交搜索，Then 后端清洗输入后正常检索
```

---

### F2: 来源引用与溯源

#### 交互流程

```
[答案页 → 参考来源区域]

默认态: 折叠展示，仅显示来源数量 "参考来源: 5篇文档"

展开后:
  - 每条来源展示:
    ├── 文档图标 + 标题（点击跳转原文，新标签页打开）
    ├── 匹配段落预览（最多3行，超出省略号）
    ├── Meta信息: 更新于YYYY-MM-DD | 作者 | 部门 | 文档类型
    ├── 相关性分数（★★★★★，基于检索相似度）
    └── [📋 复制引用] [📤 分享链接]

  - 排序: 默认按相关性降序，可按更新时间/类型筛选

引用溯源:
  - 答案正文中的每个引用标注（如 [1][2]）以蓝色上标展示
  - 点击引用标注 → 自动展开来源列表 → 滚动到对应来源 → 高亮闪烁3秒
  - 悬停引用标注 → tooltip展示来源标题 + 匹配片段前50字

溯源验证:
  - 答案正文中每个声明右侧有[✓]或[?]图标
  - [✓] = 该声明在来源文档中有明确原文支撑
  - [?] = 该声明是AI综合推理或无法直接对应到原文
  - 悬停[✓] → tooltip展示支撑原文片段
  - 悬停[?] → tooltip展示"AI综合分析，建议查阅原始文档确认"
```

#### 状态矩阵

| 状态 | 触发条件 | UI表现 |
|------|---------|--------|
| **折叠** | 答案生成完成 | 来源区域折叠，显示"N篇参考文档"摘要 |
| **展开** | 用户点击展开 | 列表展示所有来源，每条带预览和meta |
| **无来源** | LLM无法引用任何片段 | 显示"此答案未找到明确文档支撑，请谨慎参考" |
| **来源已失效** | 原文被删除或权限变更 | 来源项标记"⚠️ 原文已不可访问"，不可点击跳转 |
| **加载原文失败** | 原文链接失效 | Toast "无法打开原文，该文档可能已被移动或删除" |

#### 边界条件

| 场景 | 处理规则 |
|------|---------|
| 引用来源>20条 | 默认展示Top 10，底部[查看全部N条来源]折叠 |
| 同一文档多个片段被引用 | 合并展示为一个来源项，下面列出"引用了3个片段"，可展开 |
| 来源文档用户无权限访问 | 标记🔒"你无权访问此文档"，不展示预览片段，不提供跳转链接 |
| 用户点击跳转但SSO登录过期 | 跳转前自动刷新Token，失败则跳转到SSO登录页，登录后返回原文 |

#### 验收标准

```
AC1: Given 答案生成完成有5篇来源，When 用户查看答案，Then 答案中每个关键声明都标注引用编号[1][2]...
AC2: Given 用户点击答案中的引用标注[2]，When 来源列表展开，Then 自动滚动到第2条来源并高亮
AC3: Given 某来源文档用户无权限，When 来源列表展示时，Then 该条目标记🔒且不提供预览和跳转
AC4: Given 某声明是AI综合推理无原文支撑，When 悬停该声明旁[?]图标，Then 显示"AI综合分析"提示
AC5: Given 原文被删除，When 用户点击来源链接，Then 标记"原文已不可访问"
```

---

### F3: 用户反馈系统

#### 交互流程

```
[答案页底部反馈栏]

👍 有帮助   👎 没帮助   📋 复制答案   💬 反馈建议

点击"👎 没帮助" → 弹出细分原因面板：
  ┌──────────────────────────────────────┐
  │ 请告诉我们哪里可以改进（可多选）：       │
  │                                      │
  │ ○ 信息不准确（答案中有事实错误）         │
  │ ○ 信息不完整（缺少关键信息）            │
  │ ○ 信息已过时（与最新情况不符）           │
  │ ○ 没有回答问题（答非所问）              │
  │ ○ 答案太啰嗦（不够简洁）               │
  │ ○ 答案太简略（不够详细）               │
  │ ○ 来源不相关（提供的文档无用）           │
  │ ○ 其他                               │
  │   └─ [输入框，选"其他"时展开]           │
  │                                      │
  │ [提交反馈]  [取消]                     │
  └──────────────────────────────────────┘

提交后 → Toast "感谢反馈，我们会持续改进" + 关闭面板

"💬 反馈建议" → 自由文本输入框 + [提交]
```

#### 反馈数据流

```
用户提交反馈
  → 写入 feedback 表
  → 触发规则引擎:
    ├── 如果 "信息不准确" + 可信度标注为"高" → P1 告警，推送文档Owner + 运营
    ├── 如果 同一查询+同一问题 被3人以上点踩 → P0 告警，自动降权该来源文档
    ├── 如果 "信息已过时" → 自动标记关联文档的时效性，推送文档Owner
    └── 其他 → 进入运营后台待处理队列
  → 每周汇总报告发送给运营
```

#### 状态矩阵

| 状态 | 触发条件 | UI表现 |
|------|---------|--------|
| **未反馈** | 答案展示后 | 反馈栏展示两个按钮(👍 👎)，中性色 |
| **已点赞** | 用户点击👍 | 👍变为蓝色填充，👎灰显，按钮不可再次点击(1次) |
| **已点踩** | 用户点击👎 | 弹出原因面板；提交后👎变为红色填充 |
| **反馈提交中** | 用户提交原因 | 提交按钮 loading |
| **反馈提交失败** | 网络异常 | Toast "反馈提交失败，请重试" |

#### 边界条件

| 场景 | 处理规则 |
|------|---------|
| 用户对同一答案反复点赞取消 | 不允许取消，一次提交后不可更改 |
| 用户在细分面板中选了"其他"但未填内容 | "提交反馈"按钮disabled，提示"请填写具体内容" |
| 点踩原因全选(7项全勾) | 允许，不做限制 |
| 反馈文本含敏感词 | 正常保存但标记"需人工审核"，不自动触发规则引擎 |

#### 验收标准

```
AC1: Given 用户查看答案，When 点击"没帮助"，Then 弹出7项细分原因面板(可多选)+可选文字输入
AC2: Given 用户选中原因点击提交，When 提交成功，Then Toast确认+面板关闭+👎变为红色
AC3: Given 同一查询被3人点踩"信息不准确"，When 第3人提交反馈，Then 触发P0告警+自动降权来源文档
AC4: Given 用户点击"其他"但未填写内容，When 尝试提交，Then "提交反馈"按钮disabled
```

---

### F4: 多轮对话

#### 交互流程

```
[对话式问答页面]

用户: user-service的部署流程是什么？
AI: [生成答案...] (附带来源引用)
    → 该次问答生成一个 conversation_id

用户: 部署前需要做哪些前置检查？
AI: [基于上下文理解"部署"指user-service] → [生成前置检查清单]
    → 追加到同一 conversation

用户: 如果检查失败怎么办？
AI: [理解"检查"指前置检查] → [给出常见失败场景和处理方法]
    → 对话历史保留最近10轮

[对话历史管理]
  - 左侧对话列表(类似ChatGPT):
    每次新对话自动创建，标题取首条问题前30字
  - 支持重命名、删除对话
  - 对话过期: 30天未活跃自动归档
```

#### 上下文管理规则

```
上下文窗口: 最近10轮对话

每轮存储:
  - user_query: 用户原始问题
  - rewritten_query: 指代消解+上下文补充后的完整问题
  - answer_summary: 答案摘要(前200字)
  - retrieved_doc_ids: 引用的文档ID列表

上下文衰减:
  - 最近3轮: 完整上下文
  - 4-7轮: 仅保留query+answer_summary
  - 8-10轮: 仅保留query摘要
  - >10轮: 丢弃

话题切换检测:
  - 当用户新问题与最近3轮的语义相似度<0.3时 → 视为新话题
  - 提示"检测到新话题，是否开启新对话？[新对话] [继续当前对话]"
```

#### 验收标准

```
AC1: Given 用户刚问过"user-service部署流程"，When 追问"前置检查有哪些"，Then AI理解指的是user-service部署的前置检查
AC2: Given 对话超过10轮，When 用户追问，Then 系统丢弃最早1轮的上下文但保留最近10轮
AC3: Given 用户提问与当前话题相似度<0.3，When 提交问题，Then 提示"是否开启新对话"
AC4: Given 对话30天未活跃，When 30天后用户查看，Then 该对话自动归档(仍可查看但不能继续追问)
```

---

### F5: 权限管控

#### 权限模型

```
三层权限体系:

第一层 - 文档源权限(继承自源系统):
  Confluence Space 权限 → 知识库检索范围
  GitLab Repo 权限 → 代码文档可见性
  飞书文件夹权限 → 飞书文档可见性

第二层 - 部门角色映射:
  engineering → 技术文档 + 内部共享
  sales → 售前资料 + 公开文档 + 客户案例
  customer_service → 产品文档 + FAQ + 已知Bug
  hr → HR制度 + 员工手册
  finance → 财务制度 + 报表(受限)
  executive → 全部(含保密)

第三层 - 职级敏感度:
  L1(实习生): public + internal
  L2(正式员工): + department_internal
  L3(团队Leader): + team_confidential
  L4(总监+): + strategic_confidential
```

#### 权限执行方式

```
查询时过滤(Query-time Filtering):

1. 从SSO获取用户身份: {user_id, department, level, groups}
2. 构建权限条件:
   WHERE (access_level IN ['public', 'internal'])
      OR (access_level = 'department' AND department = user.dept)
      OR (access_level = 'confidential' AND user.level >= 3)
3. 注入到向量数据库检索查询中(pre-filter)
4. 检索结果天然只包含用户有权查看的文档
5. 来源引用也做二次过滤(防止预过滤遗漏)
```

#### 验收标准

```
AC1: Given 销售人员搜索"客户XX的合同条款"，When 该合同标记为confidential+仅限高管，Then 检索结果中不出现该文档且不暴露其存在
AC2: Given 研发人员搜索"用户服务架构"，When 该文档标记为department:engineering，Then 研发可查看但销售不可查看
AC3: Given 用户从实习生升为正式员工，When SSO角色更新后，Then 权限在下次查询时自动生效(无需手动配置)
AC4: Given 权限预过滤漏了某条文档，When 二次过滤检测到用户无权查看，Then 该来源条目标记🔒且不展示预览
```

---

### F6: 管理后台

#### 6.1 知识库健康度看板

```
路由: /admin/dashboard

┌─────────────────────────────────────────────────────┐
│ 知识库健康度                    日期范围: [近30天 ▼]  │
├─────────────────────────────────────────────────────┤
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐      │
│ │覆盖率 │ │新鲜度 │ │满意度 │ │盲区   │ │DAU   │      │
│ │ 92%🟢│ │ 71%🟢│ │ 83%🟢│ │ +3🟡 │ │310🟢 │      │
│ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘      │
│                                                     │
│ 答案质量趋势(折线图, 30天)                             │
│ 点赞率 ━━━━  点踩率 ─ ─ ─  可信度均值 ─··─··─        │
│                                                     │
│ 点踩原因分布(饼图, 7天)                               │
│ 信息不准确 40% | 信息不完整 35% | 过时 15% | 其他 10% │
│                                                     │
│ 需要关注的文档(表格)                                  │
│ ⚠️ 《微服务部署手册》487天未更新, 被引用234次          │
│ ⚠️ 《故障Runbook》395天未更新, 被引用189次             │
│                                                     │
│ 本周知识盲区(列表)                                    │
│ 🆕 Kafka消费者配置实践 (3次提问) → [分配Owner]        │
│ 🆕 OAuth2.0接入指南 (2次提问) → [分配Owner]           │
└─────────────────────────────────────────────────────┘
```

#### 6.2 反馈管理

```
路由: /admin/feedback

反馈列表(表格):
  - 查询内容 | 反馈类型 | 提交人 | 时间 | 状态 | 操作
  - 支持按类型/状态/时间筛选
  - 点击行展开详情：用户原始查询+AI答案+反馈详情

操作:
  - [标记已处理] → 状态变为resolved
  - [分配给] → 选择文档Owner
  - [关联文档] → 手动关联到某篇知识源文档
  - [创建补齐任务] → 在盲区管理中创建文档补齐工单
```

#### 6.3 数据源管理

```
路由: /admin/data-sources

每个数据源的配置项:
  - 名称/类型/状态(active/paused/error)
  - 同步频率(下拉: 15min/30min/1h/6h/每天凌晨)
  - 上次同步时间+耗时
  - 文档总数+有效文档数
  - 同步日志(最近10条)
  - [手动触发同步] [暂停同步] [编辑配置] [重新全量索引]
```

#### 验收标准

```
AC1: Given 运营人员登录后台，When 查看健康度看板，Then 展示6个核心指标卡片+趋势图+盲区列表
AC2: Given 某文档487天未更新，When 运营查看"需要关注的文档"，Then 该文档在列表中展示并标注天数
AC3: Given 用户提交了反馈，When 运营查看反馈管理页，Then 可筛选/分配/标记已处理
AC4: Given 运营点击"手动触发同步"，When 同步开始，Then 数据源状态变为"syncing"+进度展示
```

---

## 3. 数据模型

### 3.1 KnowledgeDoc（知识文档）

```json
{
  "id": "uuid",
  "source_system": "enum: confluence | gitlab | feishu | sharepoint | jira | help_center | manual",
  "source_id": "string, 源系统文档ID",
  "source_url": "string, 原始文档URL",
  "title": "string",
  "content_type": "enum: technical_doc | api_doc | faq | incident | process | meeting | product_spec | hr_policy | general",
  "content_raw": "text, 原始内容(清洗后)",
  "content_hash": "string, SHA256, 用于增量检测",
  "word_count": "integer",
  "department_tags": ["engineering", "devops", "sales"],
  "access_level": "enum: public | internal | department | confidential | restricted",
  "access_groups": ["group_id"],  // restricted时的指定群组
  "authors": ["user_id"],
  "owner_id": "uuid, 文档负责人",
  "quality_score": "float, 0.0-5.0",
  "expiry_days": "integer, 文档类型对应的过期天数(如流程类=180)",
  "last_verified_at": "ISO8601, Owner最近确认时间",
  "created_at": "ISO8601",
  "updated_at": "ISO8601",
  "deleted_at": "ISO8601 | null"
}
```

### 3.2 Chunk（文档分块）

```json
{
  "id": "uuid",
  "document_id": "uuid, FK→KnowledgeDoc",
  "chunk_index": "integer, 在文档中的序号",
  "content": "string, 分块文本",
  "token_count": "integer",
  "embedding": "float[1024], 向量(Vector DB中存储)",
  "parent_headings": ["H1", "H2"],
  "content_type_tag": "enum: text | code | table | list | faq_question | faq_answer",
  "overlap_with_prev": "boolean, 是否与前一块有重叠",
  "created_at": "ISO8601",
  "updated_at": "ISO8601"
}
```

### 3.3 QueryLog（查询日志）

```json
{
  "id": "uuid",
  "user_id": "uuid",
  "conversation_id": "uuid",
  "raw_query": "string, 用户原始输入",
  "rewritten_query": "string | null, 查询改写后",
  "retrieved_chunk_ids": ["uuid"],
  "retrieval_scores": {"chunk_id": 0.92},
  "generated_answer": "string | null, null表示无结果",
  "answer_confidence": "float, 0.0-1.0",
  "llm_model": "string",
  "total_latency_ms": "integer, 端到端耗时",
  "retrieval_latency_ms": "integer",
  "generation_latency_ms": "integer",
  "user_feedback": "enum: like | dislike | null",
  "dislike_reasons": ["inaccurate", "incomplete", "outdated", "irrelevant", "too_verbose", "too_brief", "bad_sources", "other"],
  "dislike_detail": "string | null",
  "source_clicks": ["chunk_id"],  // 用户点击了哪些来源
  "answer_copied": "boolean",
  "created_at": "ISO8601"
}
```

### 3.4 Feedback（反馈记录）

```json
{
  "id": "uuid",
  "query_log_id": "uuid, FK→QueryLog",
  "user_id": "uuid",
  "type": "enum: dislike | suggestion",
  "reasons": ["string"],
  "detail": "string | null",
  "status": "enum: pending | investigating | resolved | dismissed",
  "assigned_to": "uuid | null, 分配给谁处理",
  "related_doc_ids": ["uuid"],
  "resolution": "string | null, 处理结果说明",
  "resolved_at": "ISO8601 | null",
  "created_at": "ISO8601"
}
```

### 3.5 KnowledgeGap（知识盲区）

```json
{
  "id": "uuid",
  "topic": "string, 盲区主题/聚类标签",
  "query_examples": ["string, 3-5条代表性查询"],
  "query_count": "integer, 被提问次数",
  "unique_user_count": "integer",
  "first_seen_at": "ISO8601",
  "last_seen_at": "ISO8601",
  "status": "enum: open | assigned | in_progress | resolved",
  "assigned_team": "string | null, 负责补齐的团队",
  "assigned_to": "uuid | null",
  "created_doc_id": "uuid | null, 补齐后创建的文档ID",
  "resolved_at": "ISO8601 | null"
}
```

### 3.6 PermissionPolicy（权限策略）

```json
{
  "id": "uuid",
  "name": "string, 策略名称",
  "priority": "integer, 优先级(数字越小优先级越高)",
  "conditions": {
    "user_department": ["engineering"],
    "user_level": {"min": 2},
    "user_groups": ["group_id"]
  },
  "effect": "enum: allow | deny",
  "resource_filter": {
    "access_levels": ["public", "internal", "department"],
    "department_tags": ["engineering"],
    "source_systems": ["confluence", "gitlab"]
  },
  "enabled": "boolean",
  "created_at": "ISO8601",
  "updated_at": "ISO8601"
}
```

---

## 4. 接口契约

### 4.1 REST API 总览

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/v1/search` | 单次搜索问答 | Bearer |
| POST | `/api/v1/conversations` | 创建新对话 | Bearer |
| POST | `/api/v1/conversations/{id}/messages` | 在对话中发送消息 | Bearer |
| GET | `/api/v1/conversations` | 获取对话列表 | Bearer |
| DELETE | `/api/v1/conversations/{id}` | 删除对话 | Bearer |
| POST | `/api/v1/feedback` | 提交反馈 | Bearer |
| POST | `/api/v1/files/upload-ask` | 上传临时文件并提问 | Bearer |
| GET | `/api/v1/admin/dashboard` | 健康度看板数据 | Bearer(Admin) |
| GET | `/api/v1/admin/feedback` | 反馈列表 | Bearer(Admin) |
| PUT | `/api/v1/admin/feedback/{id}` | 处理反馈 | Bearer(Admin) |
| GET | `/api/v1/admin/gaps` | 知识盲区列表 | Bearer(Admin) |
| POST | `/api/v1/admin/sources/{id}/sync` | 手动触发数据源同步 | Bearer(Admin) |

### 4.2 关键接口定义

#### POST /api/v1/search

```
Request:
{
  "query": "string, required, max 2000 chars",
  "top_k": "integer, optional, default 5, 检索返回片段数",
  "filters": {
    "source_systems": ["confluence", "gitlab"],  // 可选, 限定检索范围
    "content_types": ["technical_doc", "api_doc"], // 可选
    "updated_after": "ISO8601"  // 可选, 只看N天内的文档
  }
}

Response 200:
{
  "query_id": "uuid",
  "answer": "string, Markdown",
  "answer_confidence": 0.85,
  "confidence_level": "high",
  "sources": [
    {
      "chunk_id": "uuid",
      "document_title": "User Service 部署指南",
      "document_url": "https://confluence.internal/...",
      "matched_text": "部署user-service到K8s集群之前，需要完成以下前置检查...",
      "relevance_score": 0.94,
      "document_type": "technical_doc",
      "department": "engineering",
      "updated_at": "2026-03-15T10:30:00Z",
      "is_accessible": true
    }
  ],
  "related_questions": ["如何回滚user-service部署？", "部署失败常见原因？"],
  "retrieval_latency_ms": 320,
  "generation_latency_ms": 2100,
  "total_latency_ms": 2420,
  "model": "deepseek-v3"
}

Response 204 (无结果):
(空响应体, HTTP 204 No Content)

Response 400:
{
  "error": "invalid_params",
  "message": "query is required and must be between 2 and 2000 characters",
  "details": {"field": "query", "value": ""}
}

Response 403:
{
  "error": "forbidden",
  "message": "你的部门无权搜索此数据源",
  "details": {"restricted_sources": ["finance_reports"]}
}
```

#### POST /api/v1/conversations/{id}/messages

```
Request:
{
  "query": "string, required, max 2000 chars",
  "attachments": ["file_id"]  // 可选, 临时文件ID
}

Response 200 (SSE流式):
event: search_start
data: {"query_id": "uuid"}

event: retrieval_progress
data: {"found": 8, "relevant": 5}

event: answer_chunk
data: {"token": "部署", "index": 0}

event: answer_chunk
data: {"token": "前", "index": 1}

... (略)

event: answer_done
data: {
  "query_id": "uuid",
  "answer_confidence": 0.85,
  "sources": [...],
  "context_window_remaining": 7  // 剩余上下文轮数
}
```

#### POST /api/v1/feedback

```
Request:
{
  "query_log_id": "uuid",
  "type": "dislike",
  "reasons": ["inaccurate", "outdated"],
  "detail": "文档中提到的是旧版API地址，新版本已改为v2.example.com/api"
}

Response 201:
{
  "feedback_id": "uuid",
  "status": "pending",
  "created_at": "ISO8601"
}
```

### 4.3 全局错误码

与 AI写作助手 PRD 共用同一套错误码体系（见该文档 4.3），额外增加：

| HTTP Status | Error Code | 说明 |
|-------------|-----------|------|
| 204 | `no_content` | 检索无结果（非错误，是正常状态） |
| 403 | `access_restricted` | 权限不足，无法访问特定数据源 |
| 422 | `query_too_short` | 查询短于2个字符 |

---

## 5. 非功能需求

### 5.1 性能

| 指标 | 目标值 | 测量方法 |
|------|--------|---------|
| 检索延迟 | P95 < 500ms | 向量检索+关键词检索+融合 总耗时 |
| 生成首token | P95 < 3s | SSE首个chunk时间 |
| 完整答案生成 | P95 < 10s | SSE结束时间 |
| 端到端响应 | P95 < 12s | 从请求到答案展示完毕 |
| 并发支持 | 500 QPS (峰值) | 压力测试 |
| API 可用性 | ≥ 99.5% (月度) | 健康检查+监控 |
| 文档同步延迟 | 新文档15分钟内可检索 | 增量同步间隔 |

### 5.2 安全

| 要求 | 实现方式 |
|------|---------|
| 认证 | 企业SSO集成(OAuth 2.0 OIDC) |
| 授权 | 三层权限模型(源系统权限+部门+职级) |
| 数据隔离 | 不同部门查询天然权限隔离(pre-filter) |
| 审计日志 | 所有查询记录留档(保留180天)，含用户/时间/查询/答案摘要 |
| 敏感信息保护 | 财务/HR/法务文档默认不可被搜索(需单独配置) |
| Prompt注入防护 | 输入清洗+输出独立解析(答案和指令分离) |
| LLM输出审核 | 输出通过内容安全过滤(防敏感信息泄露) |

### 5.3 可用性

| 要求 | 实现方式 |
|------|---------|
| 多渠道接入 | Web应用(主要) + 飞书Bot + Slack Bot + API |
| 移动端适配 | 响应式布局，搜索页移动端全屏，答案页单栏 |
| 浏览器兼容 | Chrome/Firefox/Edge/Safari 最近2个主版本 |
| 降级策略 | LLM不可用时 → 降级为关键词搜索+文档列表展示 |
| 限流 | 单用户 30次/分钟，超限提示"查询过于频繁，请{N}秒后重试" |

---

## 6. 埋点需求

### 6.1 事件清单

| 事件名 | 触发时机 | 属性 |
|--------|---------|------|
| `search_submit` | 用户提交搜索 | query_length, has_filters, source(web/bot/api) |
| `search_result` | 搜索返回结果 | query_id, has_answer(bool), answer_confidence, source_count, total_latency_ms |
| `search_no_result` | 搜索无结果 | query, rewritten_query, top_retrieval_score |
| `source_click` | 用户点击来源链接 | query_id, source_index, document_id, document_type |
| `answer_copy` | 用户复制答案 | query_id |
| `answer_like` | 用户点赞 | query_id |
| `answer_dislike` | 用户点踩 | query_id, reasons, has_detail |
| `conversation_create` | 创建新对话 | source |
| `conversation_message` | 在对话中发消息 | conversation_id, turn_number, is_new_topic |
| `gap_created` | 产生新盲区(自动) | topic, query_count |
| `gap_assigned` | 盲区分配给Owner | gap_id, assigned_team |
| `daily_active_user` | 每日首次搜索 | user_department, user_level |

### 6.2 服务端指标

| 指标 | 采集方式 |
|------|---------|
| 查询量(QPS) | API网关日志，按分钟聚合 |
| 平均检索延迟 | 服务端计时，写入QueryLog |
| 平均生成延迟 | 同上 |
| LLM Token消耗 | API调用日志 |
| 向量数据库存储量 | 每日定时采集 |
| 文档同步成功率 | Pipeline执行日志 |

---

## 7. 发布计划

### Phase 1 - MVP (Week 1-4)

| 功能 | 优先级 | 核心交付 |
|------|--------|---------|
| F1 自然语言搜索问答 | P0 | 搜索框+答案页+SSE流式输出 |
| F2 来源引用与溯源 | P0 | 来源列表+答案内引用标注+跳转原文 |
| F3 用户反馈 | P0 | 点赞/点踩+7项细分原因 |
| 数据接入(Phase 1) | P0 | Confluence + GitLab + 帮助中心 (覆盖60%文档) |
| 向量化Pipeline | P0 | 文档→分块→Embedding→向量库 |
| SSO集成 | P0 | OIDC认证+基础权限映射 |
| 基础监控 | P0 | 查询量/延迟/错误率 |

### Phase 2 - V1.0 (Week 5-8)

| 功能 | 优先级 | 核心交付 |
|------|--------|---------|
| F4 多轮对话 | P1 | 上下文管理+对话历史+话题检测 |
| F5 权限管控 | P1 | 三层权限+查询时预过滤 |
| F6 管理后台 | P1 | 健康度看板+反馈管理+数据源管理 |
| F7 知识盲区发现 | P1 | 无结果分析+盲区列表+分配Owner |
| 数据接入(Phase 2) | P1 | 飞书+Jira+SharePoint (覆盖95%文档) |
| 飞书/Slack Bot | P1 | Bot接入+@机器人问答 |

### Phase 3 - V1.5 (Week 9-12)

| 功能 | 优先级 | 核心交付 |
|------|--------|---------|
| F8 临时文件问答 | P2 | 上传→解析→临时索引→问答 |
| F9 知识关联推荐 | P2 | "看了X的人还看了Y" + 知识图谱可视化 |
| F10 客服话术生成 | P2 | 技术答案转客户沟通话术 |
| 移动端优化 | P2 | PWA + 离线缓存 |
| 多语言检索 | P2 | 英文查询→中文文档→答案翻译 |

---

## 8. 附录

### 8.1 术语表

| 术语 | 定义 |
|------|------|
| RAG | Retrieval-Augmented Generation，检索增强生成 |
| Embedding | 将文本转换为固定维度的向量表示 |
| Chunk | 文档分块，RAG中的基本检索单元 |
| RRF | Reciprocal Rank Fusion，多路检索结果融合算法 |
| RAGAS | RAG Assessment，RAG系统评估框架 |
| SSE | Server-Sent Events，服务端推送技术，用于流式输出 |
| BM25 | Best Match 25，经典关键词检索算法 |
| Re-rank | 对初步检索结果进行精排，提升头部结果相关性 |
| Query Rewriting | 查询改写，增强检索效果 |
| 知识盲区 | 用户提问但知识库中无相关文档覆盖的领域 |

### 8.2 参考文档

- 本项目前期产品方案文档（01-06）
- OpenAI Chat Completions API / Streaming
- LangChain / LlamaIndex RAG 最佳实践
- RAGAS Evaluation Framework
