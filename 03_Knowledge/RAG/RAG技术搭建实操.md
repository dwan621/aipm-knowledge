---
title: "RAG技术搭建实操"
date: 2026-06-04
tags: [type/教程, status/已完成, 大模型/RAG, AI产品经理/技术架构]
---

# RAG 技术搭建实操

> 本文是 RAG 系统的代码级搭建指南，覆盖从文档加载到问答生成的完整 Pipeline。与 [[RAG深度解析]] 配合阅读——后者重理论与策略，本文重实操与代码。

---

## 1. 整体流程

RAG 系统搭建分四个阶段：

```
数据处理 → 向量化与存储 → 检索 → 生成
```

| 阶段 | 核心任务 | 关键决策 |
|------|---------|---------|
| 数据处理 | 加载文档 → 清洗 → 分块 | chunk_size、overlap、分块策略 |
| 向量化 | 文本 → Embedding 向量 | Embedding 模型选型 |
| 存储 | 向量存入向量数据库 | FAISS / Milvus / Pinecone 选型 |
| 检索与生成 | 检索 Top-K → 拼接 Prompt → LLM 生成 | 检索方式、K 值、Prompt 模板 |

---

## 2. 数据处理

### 2.1 文档加载

LangChain 提供多种文档加载器，覆盖主流格式：

```python
from langchain_community.document_loaders import PyPDFLoader

loader = PyPDFLoader("example.pdf")
data = loader.load()
```

常用 Loader：

| Loader | 适用格式 |
|--------|---------|
| `PyPDFLoader` | PDF 文件 |
| `UnstructuredWordDocumentLoader` | Word 文档 |
| `TextLoader` | 纯文本 .txt |
| `CSVLoader` | CSV 表格 |
| `UnstructuredMarkdownLoader` | Markdown |
| `WebBaseLoader` | 网页内容 |

> 实际项目中，文档解析往往是最耗时的环节——特别是 PDF 中的表格、图片、复杂排版。PM 需要评估文档质量和解析工具的能力匹配。

### 2.2 文本分块

分块策略直接影响检索精度。详见 [[RAG深度解析#3. 分块策略详解]]。

```python
from langchain.text_splitters import RecursiveCharacterTextSplitter

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=256,      # 每块最大字符数
    chunk_overlap=50,    # 相邻块重叠字符数
    separators=["\n\n", "\n", "。", "，", " "]  # 分隔符优先级
)

chunks = text_splitter.split_documents(data)
```

**参数选择速查**：

| 场景 | chunk_size | chunk_overlap |
|------|:---------:|:------------:|
| FAQ / 短问答 | 256-512 | 30-50 |
| 技术文档 | 512-1024 | 50-100 |
| 长文报告 | 1024-2048 | 100-200 |

---

## 3. 向量化与存储

### 3.1 生成 Embedding

将分块后的文本转为向量表示，是 RAG 实现语义检索的基础。

```python
from langchain_community.embeddings import HuggingFaceEmbeddings

# 中文场景推荐使用 bge-large-zh-v1.5
embeddings = HuggingFaceEmbeddings(
    model_name="BAAI/bge-large-zh-v1.5"
)
```

**Embedding 模型选型建议**：

| 模型 | 语言 | 向量维度 | 适用场景 |
|------|:---:|:------:|---------|
| `bge-large-zh-v1.5` | 中文 | 1024 | 中文场景首选 |
| `text-embedding-3-small` | 多语言 | 512/1536 | OpenAI 生态，英文优先 |
| `m3e-base` | 中英双语 | 768 | 轻量级，适合快速验证 |

> [[大语言模型选择方法论]] 中详细讨论了模型选型的 7 维度框架，Embedding 模型的选型同样适用。

### 3.2 向量数据库存储

```python
from langchain_community.vectorstores import FAISS

# 将文档向量化并存入 FAISS
vector_store = FAISS.from_documents(chunks, embeddings)

# 持久化到本地
vector_store.save_local("vector_db_path")

# 后续加载
# vector_store = FAISS.load_local("vector_db_path", embeddings)
```

**向量数据库对比**：

| 方案 | 类型 | 适用规模 | 特点 |
|------|------|---------|------|
| **FAISS** | 本地/内存 | < 100 万向量 | 轻量，无需部署，适合原型验证 |
| **Chroma** | 本地/嵌入式 | < 100 万向量 | 上手极简，适合小项目 |
| **Milvus** | 分布式 | 亿级向量 | 企业级，支持混合检索 |
| **Pinecone** | 云服务 | 任意 | 免运维，按量付费 |

---

## 4. 检索与生成

### 4.1 配置检索器

```python
retriever = vector_store.as_retriever(
    search_type="similarity",  # 检索方式
    search_kwargs={"k": 5}     # 返回 Top-5 最相关文档
)
```

**检索方式选择**：
- `similarity`：纯语义相似度检索（Dense）
- `mmr`（最大边际相关性）：兼顾相关性和多样性
- `similarity_score_threshold`：只返回相似度超过阈值的结果

### 4.2 构建 RAG Chain

```python
from langchain.chains import RetrievalQA
from langchain_community.llms import OpenAI

llm = OpenAI(model="gpt-3.5-turbo")

qa_chain = RetrievalQA.from_chain_type(
    llm=llm,
    retriever=retriever,
    chain_type="stuff",  # 将所有检索结果拼接后一次送入 LLM
    return_source_documents=True  # 返回引用来源
)

response = qa_chain.invoke({"query": "你的问题是什么？"})
print(response["result"])
print(response["source_documents"])  # 查看引用来源
```

**Chain 类型说明**：

| chain_type | 原理 | 适用 |
|-----------|------|------|
| `stuff` | 所有 chunk 拼接后一次送入 LLM | chunk 总量 < 上下文窗口 |
| `map_reduce` | 每个 chunk 单独处理 → 汇总 | chunk 总量很大 |
| `refine` | 逐个 chunk 迭代优化答案 | 需逐步累积信息 |
| `map_rerank` | 每个 chunk 打分 → 取最高分 | 只需最相关的单个 chunk |

---

## 5. 部署与优化

### 5.1 快速原型：Streamlit

```python
import streamlit as st

st.title("RAG 知识库问答")

query = st.text_input("请输入你的问题：")
if query:
    response = qa_chain.invoke({"query": query})
    st.write(response["result"])
    
    # 展示引用来源
    with st.expander("查看引用来源"):
        for doc in response["source_documents"]:
            st.write(doc.page_content[:200] + "...")
```

### 5.2 性能优化方向

| 优化方向 | 具体手段 | 预期效果 |
|---------|---------|---------|
| **检索精度** | 混合检索（Dense + Sparse BM25）、Rerank | 提升 Top-5 准确率 10-20% |
| **响应速度** | GPU 加速 Embedding、模型量化 | 降低延迟 50-80% |
| **成本控制** | 缓存高频问题、模型降级 | 降低 API 成本 30-60% |
| **答案质量** | 优化 System Prompt、Few-shot 示例 | 提升忠实度和完整度 |

> [[提示工程]] 中详细讲解了 RAG 场景下的 Prompt 设计——包括引用溯源格式、System Prompt 模板化、不敢回答的处理策略。

---

## 本章小结

RAG 搭建的核心链路：**加载 → 分块 → 向量化 → 存储 → 检索 → 生成**。每一步都有多种选择，PM 不需要亲自写代码，但需要理解每个环节的技术选型如何影响产品体验。

- **分块策略**是检索精度的第一决定因素
- **Embedding 模型**决定语义理解的天花板
- **向量数据库**选型影响扩展性和成本
- **Chain 类型**需根据文档量级和响应速度要求选择

---

## 相关笔记

- [[MOC - RAG]] — RAG 主题总览
- [[RAG深度解析]] — RAG 理论、策略与 PM 视角的完整分析
- [[RAG应用部署与交互设计]] — RAG 应用的产品化与交互设计
- [[大语言模型选择方法论]] — Embedding 模型和生成模型的选型框架
- [[提示工程]] — RAG 生成环节的 Prompt 设计与优化
- [[数据集构建]] — 知识库文档处理与数据工程
- [[Agent核心概念]] — RAG 作为 Agent 的知识底座
- [[MOC - AI产品经理学习路线图]] — 返回学习总览
