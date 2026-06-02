# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

This is a **documentation-only** repository — an AI product manager (AI PM) learning portfolio. All content is in Chinese (Simplified). There is no code, build system, or test suite.

## Directory structure

```
AI产品经理学习路线图.md          # Learning roadmap: 9 modules, 30+ topics with project cases
dy产品经理视频学习.md             # Video-based PM learning notes (Douyin)
docs/superpowers/plans/           # Implementation plans for structured work
projects/
  ai-writing-assistant/           # AI Writing Assistant — complete product documentation
  rag-knowledge-qa/               # RAG Knowledge QA System — complete product documentation
```

## The two product projects

Each project follows the same structured PM workflow (user research → architecture → design → evaluation → PRD):

**`projects/ai-writing-assistant/`** — AI writing tool for Chinese content creators (WeChat, Zhihu, Xiaohongshu, etc.). Covers full content creation pipeline: topic selection → outline → writing → optimization → publishing. Documents include user research (5 creator interviews), product architecture, interaction prototypes, prompt templates, error handling strategy, and an evaluation system. Target: reduce 3-hour writing sessions to 45 minutes.

**`projects/rag-knowledge-qa/`** — Enterprise RAG-based knowledge base Q&A system for medium-to-large companies. Natural language queries against internal documents (Confluence, SharePoint, Git, email) with traceable, citation-backed answers. Documents include requirement research (5 persona interviews), data inventory, solution design (chunking + retrieval + permission model), evaluation plan (RAGAS metrics, 100-test-set), operations plan, and ROI analysis.

## Plans

Implementation plans live in `docs/superpowers/plans/`. Each plan uses checkbox-based task tracking (`- [ ]`) and specifies files to create/modify, architecture, and self-review criteria. When working from a plan, follow the checklist sequentially and check off items as completed.

## File naming conventions

Within a project directory, documents are numbered by workflow order:
- `01-` through `06-` — supporting documents (research, architecture, design, evaluation, etc.)
- `PRD.md` — the final Product Requirements Document
- `README.md` — project overview and document index
