---
title: "LazyLLM实战：构建RAG+Text2SQL综合问答Agent"
date: 2026-06-05
tags: [type/教程, status/已完成, 大模型/Agent, 大模型/RAG, AI产品经理/Agent设计]
source: "CSDN-程序员超超-Agent开发笔记"
---

# LazyLLM 实战：构建 RAG + Text2SQL 综合问答 Agent

> 实战案例：用 LazyLLM 从零构建「影视飓风百晓生 Agent」——综合运用 RAG、text2SQL 实现跨视频内容问答和结构化数据查询，核心业务代码仅约 100 行。

---

## 1. 项目背景与架构

互联网文本数据已被充分使用，但**视频和播客中蕴藏大量高价值信息**。虽然已有能与单个视频 Chat 的工具，但缺少对某个 UP 主所有视频内容综合对话的 Agent。

本项目涉及两种查询类型：
- **结构化数据查询**（text2SQL）：如播放量、分区统计
- **非结构化内容理解**（RAG）：如视频文案内容问答

**整体架构**：统一入口 → 意图识别 → [RAG 分支 / SQL 分支] → 结果汇总

```
用户问题
   │
   ▼
意图分类器（IntentClassifier）
   │
   ├── "咨询内容" ──▶ RAG Pipeline ──▶ 知识问答结果
   │
   └── "统计分析" ──▶ ReAct Agent ──▶ 数据查询+图表结果
                         │
                    ┌────┴────┐
               run_sql_query  run_code
```

---

## 2. 为什么选 LazyLLM

| 优势 | 说明 |
|------|------|
| **数据流范式直观** | 像画流程图一样用代码描述流程，每个模块可插拔、可独立调试 |
| **组件高度统一** | LLM 调用、RAG、Agent 工具调用等接口一致，切换模型/数据库只需改参数 |
| **学习成本低** | 不强制继承复杂基类，任意 Python 函数可无缝接入数据流 |

核心代码量统计：
- RAG Pipeline：约 30 行
- text2SQL 工具：约 10 行
- ReAct Agent（统计分析）：约 10 行
- 意图分类器：约 10 行

---

## 3. 关键实现步骤

### 3.1 数据准备

通过爬虫抓取 B 站频道下所有视频的链接、标题、数据及文本内容。音频使用 `yt-dlp` 下载后通过 STT 接口转为文字。

### 3.2 RAG 知识问答 Pipeline

核心流程：向量数据库构建 → 召回 → 重排 → 生成

LazyLLM 通过 `Document` 类统一管理数据源，`pipeline()` 声明式编排各环节：

```
documents → Retriever(topk=10) → Reranker(topk=5) → Formatter → LLM 生成
```

每个组件都是独立模块，优化单个环节只需修改少量代码。

### 3.3 Text2SQL 数据查询

核心组件：
- **SqlManager**：统一管理数据库连接，需传入表结构定义
- **SqlCall**：实现自然语言到 SQL 转换，执行查询并返回结果

### 3.4 ReAct Agent 统计分析

通过 `fc_register("tool")` 装饰器将 Python 函数注册为 Agent 可用工具（如 `run_code`、`run_sql_query`），Agent 自动在 Thought → Action → Observation 循环中编排这些工具。

### 3.5 意图分类与主 Agent

使用 `IntentClassifier` 进行意图分类，通过 `switch-case` 将不同意图路由到对应子工作流，实现统一交互入口。

---

## 4. 关键启示

1. **好的框架解放开发者心智**：专注「实现什么功能」而非「如何实现」
2. **数据流设计便于调试管理**：数据在各模块间的传递清晰可控
3. **框架需要在功能性和便利性间权衡**：降低学习成本的同时保留深入底层的灵活性
4. **知识库灵活配置是差异化优势**：LazyLLM 平台支持自定义离线解析和在线召回策略，让开发者掌控准确率

> 参考开源项目：[LazyAGI/LazyLLM](https://github.com/LazyAGI/LazyLLM) | 案例代码：[loveQt/chatBilibiliUp](https://github.com/loveQt/chatBilibiliUp)

---

## 相关笔记

- [[Agent开发框架选型指南]] — LazyLLM 在开源框架中的定位与对比
- [[Agent核心概念]] — ReAct Agent 模式的底层原理
- [[RAG深度解析]] — RAG Pipeline 各环节的技术详解
- [[MOC - AI Agent]] — 返回 Agent 主题总览
- [[MOC - 技术架构]] — AI 产品的技术架构总览
