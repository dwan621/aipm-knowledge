# AIPM 知识库重构计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 AIPM 知识库从「结构化文档集」重构为符合 Routine 宪法的「双向链接知识图谱」，引入 YAML frontmatter、标签体系、Wiki-link、MOC 和模板。

**Architecture:** 采用 Routine 知识库的「文件夹管理领域，标签管属性」六目录结构。对 43+ 篇现有笔记进行三轮处理：结构迁移（目录重组+重命名）→ 元数据注入（frontmatter+标签）→ 知识连接（MOC+wikilink）。

**Tech Stack:** Obsidian Markdown, YAML frontmatter, Wiki-links, Git (history preservation)

---

## ⚠️ 待确认事项（请在实施前回复）

以下 5 个决策点直接影响重构方案，请逐一确认：

### 决策 1：`docs/superpowers/` 目录归属

当前 `docs/superpowers/plans/` 和 `docs/superpowers/specs/` 是开发过程产物（计划文档、设计规格）。
- **方案 A（推荐）**：保留在 `docs/superpowers/` 独立路径，不纳入 Routine 六大目录。理由：这些是工作过程产物，不是知识笔记。只在 CLAUDE.md 中注明其存在。
- **方案 B**：移入 `04_Projects/AIPM知识库建设/` 作为项目文档。
- **方案 C**：移入 `06_Assets/` 作为参考资料。

### 决策 2：学习笔记的原子化程度

当前 `docs/learning/` 下 16 章笔记每章 15-33KB，内容非常丰富（如第 1 章涵盖需求分析、竞品调研、数据分析等多个子主题）。
- **方案 A（推荐，保守）**：保持现有 16 章结构不动，只添加 frontmatter + tags + wikilinks。优点：改动小、风险低、不破坏现有引用关系。后续你可自行拆分。
- **方案 B（激进）**：将 16 章拆分为 40-60 篇原子化笔记（如「需求分析的不确定性管理」「竞品调研的 AI 维度」等独立概念）。优点：更符合 Routine 宪法，链接更精细。缺点：工作量巨大，需要你审核拆分边界。

### 决策 3：`dy产品经理视频学习.md` 处理方式

这是原始未处理的视频笔记，内容为大纲形式。
- **方案 A**：放入 `00_Inbox/`，标记 `#status/待处理`，后续由你或 AI 按职责一流程原子化处理。
- **方案 B**：我直接将其拆分为多篇原子化笔记，归入 `03_Knowledge/` 对应领域。

### 决策 4：`AIPM-JD/` 目录归属

包含 JD 综合分析和原始数据。
- **方案 A**：归入 `03_Knowledge/行业研究/`，作为 AI PM 行业研究资料。
- **方案 B**：归入 `04_Projects/AIPM求职分析/`，作为独立项目。
- **方案 C**：保持独立，不移入六大目录（类似决策 1 的 docs/superpowers）。

### 决策 5：Git 历史处理

AIPM 有自己的 `.git/` 仓库。
- **方案 A（推荐）**：所有文件移动使用 `git mv`，完整保留提交历史。
- **方案 B**：直接文件系统操作，不考虑 git 历史。

---

## 阶段零：现状确认与备份

### Task 0: 环境检查与快照

**Files:**
- Read: `AIPM/CLAUDE.md`（已完成）
- Read: `AIPM/AI产品经理学习路线图.md`（已完成）
- Read: `AIPM/dy产品经理视频学习.md`（已完成）

- [ ] **Step 1: 记录当前 git 状态**

```bash
cd "E:\Obsidian\Chrisvault\AIPM" && git log --oneline -10
```

- [ ] **Step 2: 创建重构前快照标签**

```bash
cd "E:\Obsidian\Chrisvault\AIPM" && git tag pre-restructure-2026-06-04
```

- [ ] **Step 3: 确保工作区干净**

```bash
cd "E:\Obsidian\Chrisvault\AIPM" && git status
```

Expected: `nothing to commit, working tree clean`

- [ ] **Step 4: 列出所有待处理文件清单**

```bash
cd "E:\Obsidian\Chrisvault\AIPM" && find . -name "*.md" -not -path "./.git/*" | sort
```

---

## 阶段一：目录结构重组

### Task 1: 创建 Routine 风格六目录

- [ ] **Step 1: 创建新目录结构**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
mkdir -p 00_Inbox 01_Daily 02_Reading 03_Knowledge 04_Projects 05_Templates 06_Assets
```

- [ ] **Step 2: 在 03_Knowledge 下创建领域子目录**

根据学习路线图和现有笔记内容，创建以下子目录：

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
mkdir -p "03_Knowledge/AI基础认知"
mkdir -p "03_Knowledge/数据策略"
mkdir -p "03_Knowledge/产品设计方法"
mkdir -p "03_Knowledge/模型评估"
mkdir -p "03_Knowledge/大模型应用"
mkdir -p "03_Knowledge/RAG"
mkdir -p "03_Knowledge/AI-Agent"
mkdir -p "03_Knowledge/商业与定价"
mkdir -p "03_Knowledge/合规与伦理"
mkdir -p "03_Knowledge/技术架构"
mkdir -p "03_Knowledge/提示工程"
mkdir -p "03_Knowledge/多模态"
mkdir -p "03_Knowledge/传统PM基础"
mkdir -p "03_Knowledge/行业研究"
```

- [ ] **Step 3: 验证目录结构**

```bash
cd "E:\Obsidian\Chrisvault\AIPM" && find 00_Inbox 01_Daily 02_Reading 03_Knowledge 04_Projects 05_Templates 06_Assets -type d | sort
```

### Task 2: 迁移项目文档到 04_Projects

- [ ] **Step 1: 迁移 ai-writing-assistant 项目（git mv 保留历史）**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git mv projects/ai-writing-assistant 04_Projects/ai-writing-assistant
```

- [ ] **Step 2: 迁移 rag-knowledge-qa 项目**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git mv projects/rag-knowledge-qa 04_Projects/rag-knowledge-qa
```

- [ ] **Step 3: 清理空的 projects/ 目录**

```bash
cd "E:\Obsidian\Chrisvault\AIPM" && rmdir projects 2>/dev/null || echo "目录非空或已删除"
```

### Task 3: 迁移学习笔记到 03_Knowledge

**映射关系**（16 章 → 14 个领域子目录）：

| 原路径 | 新路径 |
|--------|--------|
| `docs/learning/01-traditional-pm-foundation.md` | `03_Knowledge/传统PM基础/传统PM基础与AI PM的关联.md` |
| `docs/learning/02-ai-scenario-selection.md` | `03_Knowledge/产品设计方法/AI场景落地选择.md` |
| `docs/learning/03-llm-selection-methodology.md` | `03_Knowledge/大模型应用/大语言模型选择方法论.md` |
| `docs/learning/04-dataset-construction.md` | `03_Knowledge/数据策略/数据集构建.md` |
| `docs/learning/05-evaluation-system.md` | `03_Knowledge/模型评估/评价体系搭建.md` |
| `docs/learning/06-badcase-analysis.md` | `03_Knowledge/模型评估/Badcase分析与产品迭代.md` |
| `docs/learning/07-user-feedback-system.md` | `03_Knowledge/产品设计方法/用户反馈体系.md` |
| `docs/learning/08-rag-deep-dive.md` | `03_Knowledge/RAG/RAG深度解析.md` |
| `docs/learning/09-business-model-pricing.md` | `03_Knowledge/商业与定价/商业模式与定价.md` |
| `docs/learning/10-operations-support.md` | `03_Knowledge/商业与定价/运营支持.md` |
| `docs/learning/11-agent-core-concepts.md` | `03_Knowledge/AI-Agent/Agent核心概念.md` |
| `docs/learning/12-agent-memory-security.md` | `03_Knowledge/AI-Agent/Agent记忆与安全.md` |
| `docs/learning/13-agent-product-practice.md` | `03_Knowledge/AI-Agent/Agent产品实践.md` |
| `docs/learning/14-prompt-engineering.md` | `03_Knowledge/提示工程/提示工程.md` |
| `docs/learning/15-multimodal-product-design.md` | `03_Knowledge/多模态/多模态产品设计.md` |
| `docs/learning/16-tech-architecture-collaboration.md` | `03_Knowledge/技术架构/技术架构与研发协作.md` |

- [ ] **Step 1: 批量 git mv 学习笔记（1-4章）**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git mv docs/learning/01-traditional-pm-foundation.md "03_Knowledge/传统PM基础/传统PM基础与AI PM的关联.md"
git mv docs/learning/02-ai-scenario-selection.md "03_Knowledge/产品设计方法/AI场景落地选择.md"
git mv docs/learning/03-llm-selection-methodology.md "03_Knowledge/大模型应用/大语言模型选择方法论.md"
git mv docs/learning/04-dataset-construction.md "03_Knowledge/数据策略/数据集构建.md"
```

- [ ] **Step 2: 批量 git mv 学习笔记（5-8章）**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git mv docs/learning/05-evaluation-system.md "03_Knowledge/模型评估/评价体系搭建.md"
git mv docs/learning/06-badcase-analysis.md "03_Knowledge/模型评估/Badcase分析与产品迭代.md"
git mv docs/learning/07-user-feedback-system.md "03_Knowledge/产品设计方法/用户反馈体系.md"
git mv docs/learning/08-rag-deep-dive.md "03_Knowledge/RAG/RAG深度解析.md"
```

- [ ] **Step 3: 批量 git mv 学习笔记（9-12章）**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git mv docs/learning/09-business-model-pricing.md "03_Knowledge/商业与定价/商业模式与定价.md"
git mv docs/learning/10-operations-support.md "03_Knowledge/商业与定价/运营支持.md"
git mv docs/learning/11-agent-core-concepts.md "03_Knowledge/AI-Agent/Agent核心概念.md"
git mv docs/learning/12-agent-memory-security.md "03_Knowledge/AI-Agent/Agent记忆与安全.md"
```

- [ ] **Step 4: 批量 git mv 学习笔记（13-16章）**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git mv docs/learning/13-agent-product-practice.md "03_Knowledge/AI-Agent/Agent产品实践.md"
git mv docs/learning/14-prompt-engineering.md "03_Knowledge/提示工程/提示工程.md"
git mv docs/learning/15-multimodal-product-design.md "03_Knowledge/多模态/多模态产品设计.md"
git mv docs/learning/16-tech-architecture-collaboration.md "03_Knowledge/技术架构/技术架构与研发协作.md"
```

- [ ] **Step 5: 清理空的 docs/learning/ 目录**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
rmdir docs/learning 2>/dev/null && echo "已删除"
rmdir docs 2>/dev/null || echo "docs/ 下仍有 superpowers/ 子目录，保留"
```

### Task 4: 迁移根级散落文件

- [ ] **Step 1: 迁移学习路线图（这是全局 MOC）**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git mv AI产品经理学习路线图.md "03_Knowledge/MOC - AI产品经理学习路线图.md"
```

- [ ] **Step 2: 迁移原始视频笔记到 Inbox**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git mv dy产品经理视频学习.md "00_Inbox/dy产品经理视频学习.md"
```

- [ ] **Step 3: 迁移 JD 分析到行业研究**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git mv AIPM-JD "03_Knowledge/行业研究/AIPM-JD"
```

### Task 5: 验证阶段一结构

- [ ] **Step 1: 输出完整目录树（排除 .git 和 docs/superpowers）**

```bash
cd "E:\Obsidian\Chrisvault\AIPM" && find . -not -path "./.git/*" -not -path "./docs/superpowers/*" | sort
```

Expected output 应包含:
- `00_Inbox/dy产品经理视频学习.md`
- `01_Daily/`（空）
- `02_Reading/`（空）
- `03_Knowledge/` 下 14 个子目录 + MOC 路线图
- `04_Projects/ai-writing-assistant/` 和 `rag-knowledge-qa/`
- `05_Templates/`（空）
- `06_Assets/`（空）
- `CLAUDE.md`（保留原位置）
- `AI产品经理学习路线图.md` 已消失（移入 03_Knowledge）
- `AIPM-JD/` 已消失（移入 03_Knowledge/行业研究）
- `projects/` 已消失

- [ ] **Step 2: 提交阶段一**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git add -A
git commit -m "restructure: 目录重组为Routine六目录结构

- 创建 00_Inbox ~ 06_Assets 六大功能目录
- 16章学习笔记迁移至 03_Knowledge 对应领域子目录
- 项目文档迁移至 04_Projects
- JD分析归入 03_Knowledge/行业研究
- 原始视频笔记归入 00_Inbox
- 学习路线图重命名为 MOC - AI产品经理学习路线图"
```

---

## 阶段二：元数据注入（Frontmatter + 标签）

### 模板定义

所有笔记将使用以下统一 frontmatter 模板：

```yaml
---
title: "笔记标题"
date: 2026-06-04
tags: [type/类型, status/状态]
---
```

### Task 6: 为 03_Knowledge 笔记注入 Frontmatter（第1-6章）

**操作方式**：在每个 .md 文件的 `# 标题` 之前插入 YAML frontmatter 块。使用 Edit 工具在文件开头精确插入。

- [ ] **Step 1: 传统PM基础与AI PM的关联.md**

文件: `03_Knowledge/传统PM基础/传统PM基础与AI PM的关联.md`

在文件开头 `# 第一章：传统PM基本功与AI PM的关联` 之前插入：

```yaml
---
title: "传统PM基本功与AI PM的关联"
date: 2026-06-04
tags: [type/教程, status/已完成, AI产品经理/传统PM]
---
```

- [ ] **Step 2: AI场景落地选择.md**

文件: `03_Knowledge/产品设计方法/AI场景落地选择.md`

```yaml
---
title: "AI场景落地选择"
date: 2026-06-04
tags: [type/教程, status/已完成, AI产品经理/场景设计]
---
```

- [ ] **Step 3: 大语言模型选择方法论.md**

文件: `03_Knowledge/大模型应用/大语言模型选择方法论.md`

```yaml
---
title: "大语言模型选择方法论"
date: 2026-06-04
tags: [type/教程, status/已完成, 大模型/模型选型, AI产品经理/技术决策]
---
```

- [ ] **Step 4: 数据集构建.md**

文件: `03_Knowledge/数据策略/数据集构建.md`

```yaml
---
title: "数据集构建"
date: 2026-06-04
tags: [type/教程, status/已完成, AI产品经理/数据工程]
---
```

- [ ] **Step 5: 评价体系搭建.md**

文件: `03_Knowledge/模型评估/评价体系搭建.md`

```yaml
---
title: "评价体系搭建"
date: 2026-06-04
tags: [type/教程, status/已完成, AI产品经理/模型评估]
---
```

- [ ] **Step 6: Badcase分析与产品迭代.md**

文件: `03_Knowledge/模型评估/Badcase分析与产品迭代.md`

```yaml
---
title: "Badcase分析与产品迭代"
date: 2026-06-04
tags: [type/教程, status/已完成, AI产品经理/模型评估, AI产品经理/产品迭代]
---
```

### Task 7: 为 03_Knowledge 笔记注入 Frontmatter（第7-12章）

- [ ] **Step 1: 用户反馈体系.md**

文件: `03_Knowledge/产品设计方法/用户反馈体系.md`

```yaml
---
title: "用户反馈体系"
date: 2026-06-04
tags: [type/教程, status/已完成, AI产品经理/用户研究]
---
```

- [ ] **Step 2: RAG深度解析.md**

文件: `03_Knowledge/RAG/RAG深度解析.md`

```yaml
---
title: "RAG深度解析"
date: 2026-06-04
tags: [type/教程, status/已完成, 大模型/RAG, AI产品经理/技术架构]
---
```

- [ ] **Step 3: 商业模式与定价.md**

文件: `03_Knowledge/商业与定价/商业模式与定价.md`

```yaml
---
title: "商业模式与定价"
date: 2026-06-04
tags: [type/教程, status/已完成, AI产品经理/商业化]
---
```

- [ ] **Step 4: 运营支持.md**

文件: `03_Knowledge/商业与定价/运营支持.md`

```yaml
---
title: "运营支持"
date: 2026-06-04
tags: [type/教程, status/已完成, AI产品经理/运营]
---
```

- [ ] **Step 5: Agent核心概念.md**

文件: `03_Knowledge/AI-Agent/Agent核心概念.md`

```yaml
---
title: "Agent核心概念"
date: 2026-06-04
tags: [type/教程, status/已完成, 大模型/Agent, AI产品经理/Agent设计]
---
```

- [ ] **Step 6: Agent记忆与安全.md**

文件: `03_Knowledge/AI-Agent/Agent记忆与安全.md`

```yaml
---
title: "Agent记忆与安全"
date: 2026-06-04
tags: [type/教程, status/已完成, 大模型/Agent, AI产品经理/Agent设计]
---
```

### Task 8: 为 03_Knowledge 笔记注入 Frontmatter（第13-16章 + MOC）

- [ ] **Step 1: Agent产品实践.md**

文件: `03_Knowledge/AI-Agent/Agent产品实践.md`

```yaml
---
title: "Agent产品实践"
date: 2026-06-04
tags: [type/教程, status/已完成, 大模型/Agent, AI产品经理/Agent设计]
---
```

- [ ] **Step 2: 提示工程.md**

文件: `03_Knowledge/提示工程/提示工程.md`

```yaml
---
title: "提示工程"
date: 2026-06-04
tags: [type/教程, status/已完成, 大模型/提示工程, AI产品经理/技术能力]
---
```

- [ ] **Step 3: 多模态产品设计.md**

文件: `03_Knowledge/多模态/多模态产品设计.md`

```yaml
---
title: "多模态产品设计"
date: 2026-06-04
tags: [type/教程, status/已完成, AI产品经理/多模态]
---
```

- [ ] **Step 4: 技术架构与研发协作.md**

文件: `03_Knowledge/技术架构/技术架构与研发协作.md`

```yaml
---
title: "技术架构与研发协作"
date: 2026-06-04
tags: [type/教程, status/已完成, AI产品经理/技术架构, AI产品经理/团队协作]
---
```

- [ ] **Step 5: MOC - AI产品经理学习路线图.md**

文件: `03_Knowledge/MOC - AI产品经理学习路线图.md`

```yaml
---
title: "AI产品经理学习路线图"
date: 2026-06-04
tags: [type/MOC, status/进行中, AI产品经理/学习路径]
---
```

### Task 9: 为 04_Projects 下所有项目文档注入 Frontmatter

- [ ] **Step 1: ai-writing-assistant 项目文档（README + 01-06 + PRD）**

每个文件插入对应的 frontmatter。以 README.md 为例：

文件: `04_Projects/ai-writing-assistant/README.md`

```yaml
---
title: "AI写作助手 - 项目总览"
date: 2026-06-04
tags: [type/笔记, status/已完成, 项目/AI写作助手]
project: ai-writing-assistant
---
```

完整清单（7 个文件，统一 `tags: [type/笔记, status/已完成, 项目/AI写作助手]`）：
- `04_Projects/ai-writing-assistant/README.md`
- `04_Projects/ai-writing-assistant/01-user-research.md`
- `04_Projects/ai-writing-assistant/02-product-architecture.md`
- `04_Projects/ai-writing-assistant/03-interaction-prototype.md`
- `04_Projects/ai-writing-assistant/04-prompt-templates.md`
- `04_Projects/ai-writing-assistant/05-error-handling-strategy.md`
- `04_Projects/ai-writing-assistant/06-evaluation-system.md`
- `04_Projects/ai-writing-assistant/PRD.md`

- [ ] **Step 2: rag-knowledge-qa 项目文档**

同样为 8 个文件注入 frontmatter，`tags: [type/笔记, status/已完成, 项目/RAG知识问答]`：
- `04_Projects/rag-knowledge-qa/README.md`
- `04_Projects/rag-knowledge-qa/01-requirement-research.md`
- `04_Projects/rag-knowledge-qa/02-data-inventory.md`
- `04_Projects/rag-knowledge-qa/03-solution-design.md`
- `04_Projects/rag-knowledge-qa/04-evaluation-plan.md`
- `04_Projects/rag-knowledge-qa/05-operations-plan.md`
- `04_Projects/rag-knowledge-qa/06-roi-analysis.md`
- `04_Projects/rag-knowledge-qa/PRD.md`

### Task 10: 为 JD 分析和 Inbox 笔记注入 Frontmatter

- [ ] **Step 1: JD综合分析.md**

文件: `03_Knowledge/行业研究/AIPM-JD/AI产品经理JD综合分析.md`

```yaml
---
title: "AI产品经理JD综合分析"
date: 2026-06-04
tags: [type/笔记, status/已完成, AI产品经理/行业研究, AI产品经理/求职]
---
```

- [ ] **Step 2: 原始JD数据.md**

文件: `03_Knowledge/行业研究/AIPM-JD/原始JD数据.md`

```yaml
---
title: "原始JD数据"
date: 2026-06-04
tags: [type/素材, status/已完成, AI产品经理/行业研究]
---
```

- [ ] **Step 3: dy产品经理视频学习.md（Inbox）**

文件: `00_Inbox/dy产品经理视频学习.md`

```yaml
---
title: "抖音产品经理视频学习笔记"
date: 2026-06-04
tags: [status/待处理, type/素材, AI产品经理/学习笔记]
---
```

### Task 11: 提交阶段二

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git add -A
git commit -m "feat: 为全部笔记注入YAML frontmatter与层级标签

- 16章学习笔记: type/教程 + status/已完成 + 领域标签
- 2个项目文档集: type/笔记 + status/已完成 + 项目标签
- JD分析: type/笔记 + 行业研究标签
- 路线图MOC: type/MOC + status/进行中
- Inbox待处理: status/待处理
- 标签格式统一为 #一级/二级 层级结构"
```

---

## 阶段三：知识连接（MOC + Wiki-links）

### Task 12: 创建领域 MOC 文件

当 `03_Knowledge` 下某子目录笔记 ≥ 2 篇时，为其创建 MOC（按宪法，≥5 篇触发，但 Agent 子目录已有 3 篇，可作为纽带先行创建）。

- [ ] **Step 1: 创建 MOC - AI Agent**

文件: `03_Knowledge/AI-Agent/MOC - AI Agent.md`

```markdown
---
title: "AI Agent 产品设计"
date: 2026-06-04
tags: [type/MOC, status/进行中, 大模型/Agent, AI产品经理/Agent设计]
---

# MOC - AI Agent

> AI Agent 是当前大模型应用的最前沿方向。本主题涵盖 Agent 核心概念、记忆系统、安全机制和产品实践。

## 核心理论

- [[Agent核心概念]]：Agent 的定义、架构模式（ReAct/Plan-Execute/Multi-Agent）、工具调用机制
- [[Agent记忆与安全]]：短期/长期记忆管理、上下文窗口策略、安全护栏与权限控制
- [[Agent产品实践]]：Agent 产品设计模式、多 Agent 协作、人机协同工作流

## 应用场景

- 智能客服 Agent
- 代码助手 Agent（如 Copilot）
- 自动化工作流 Agent
- 个人助理 Agent

## 相关主题

- [[MOC - AI产品经理学习路线图]]
- [[大语言模型选择方法论]]
- [[RAG深度解析]]
```

- [ ] **Step 2: 创建 MOC - 模型评估**

文件: `03_Knowledge/模型评估/MOC - 模型评估.md`

```markdown
---
title: "模型评估与迭代"
date: 2026-06-04
tags: [type/MOC, status/进行中, AI产品经理/模型评估]
---

# MOC - 模型评估

> 模型评估是 AI PM 区别于传统 PM 的核心能力。没有评估就没有迭代方向。

## 核心理论

- [[评价体系搭建]]：准确率/召回率/用户采纳率等指标体系、自动化评估 vs 人工评估
- [[Badcase分析与产品迭代]]：Badcase 归因方法论、差异化迭代策略、与算法团队的协作排期

## 应用场景

- 模型上线前的质量门禁
- 用户反馈驱动的持续优化
- A/B 测试中的模型选型决策

## 相关主题

- [[MOC - AI产品经理学习路线图]]
- [[数据集构建]]
- [[用户反馈体系]]
```

- [ ] **Step 3: 创建 MOC - 产品设计方法**

文件: `03_Knowledge/产品设计方法/MOC - 产品设计方法.md`

```markdown
---
title: "AI产品设计方法"
date: 2026-06-04
tags: [type/MOC, status/进行中, AI产品经理/产品设计]
---

# MOC - 产品设计方法

> AI 产品设计面临不确定性管理、场景选择和用户预期控制三大特殊挑战。

## 核心理论

- [[AI场景落地选择]]：问答/识别/审核/生成等场景的选型方法论
- [[用户反馈体系]]：埋点体系设计、问卷访谈、反馈数据闭环

## 应用场景

- 新产品的 AI 能力选型
- 现有产品的 AI 化改造决策
- 用户体验度量与迭代

## 相关主题

- [[MOC - AI产品经理学习路线图]]
- [[传统PM基础与AI PM的关联]]
- [[评价体系搭建]]
```

- [ ] **Step 4: 创建 MOC - 商业与定价**

文件: `03_Knowledge/商业与定价/MOC - 商业与定价.md`

```markdown
---
title: "AI产品商业化"
date: 2026-06-04
tags: [type/MOC, status/进行中, AI产品经理/商业化]
---

# MOC - 商业与定价

> AI 产品的商业模式与传统 SaaS 有本质不同：Token 计费、模型成本递减、免费策略的飞轮效应。

## 核心理论

- [[商业模式与定价]]：Token 计费 vs 订阅制、Freemium 策略、API 定价模型
- [[运营支持]]：上线后的持续运营、用户教育、模型版本管理

## 应用场景

- B2C AI 产品定价策略
- B2B API 服务定价模型
- 开源模型的商业化路径

## 相关主题

- [[MOC - AI产品经理学习路线图]]
- [[大语言模型选择方法论]]
```

### Task 13: 为学习笔记添加双向 Wiki-links

在每篇学习笔记末尾添加「相关笔记」小节，建立知识网络。

- [ ] **Step 1: 传统PM基础 → 关联笔记**

文件: `03_Knowledge/传统PM基础/传统PM基础与AI PM的关联.md`

在文件末尾（`---` 最后的分隔线之后）追加:

```markdown
---

## 相关笔记

- [[AI场景落地选择]] — 从传统需求分析到 AI 场景选择的方法论延伸
- [[评价体系搭建]] — AI PM 如何用量化评估替代传统 PM 的确定性验证
- [[用户反馈体系]] — 传统用户研究在 AI 产品中的进化
- [[MOC - AI产品经理学习路线图]] — 返回学习总览
```

- [ ] **Step 2: AI场景落地选择 → 关联笔记**

文件: `03_Knowledge/产品设计方法/AI场景落地选择.md`

```markdown
---

## 相关笔记

- [[传统PM基础与AI PM的关联]] — 场景选择的前提：理解传统 PM 能力边界
- [[大语言模型选择方法论]] — 场景确定后如何选择基座模型
- [[数据集构建]] — 场景落地需要什么样的数据支撑
- [[MOC - 产品设计方法]] — 返回产品设计方法总览
```

- [ ] **Step 3: 大语言模型选择方法论 → 关联笔记**

文件: `03_Knowledge/大模型应用/大语言模型选择方法论.md`

```markdown
---

## 相关笔记

- [[AI场景落地选择]] — 先定场景，再选模型
- [[评价体系搭建]] — 如何评估所选模型的表现
- [[商业模式与定价]] — 模型成本如何影响产品定价
- [[提示工程]] — 选定模型后的调优手段
- [[MOC - AI产品经理学习路线图]] — 返回学习总览
```

- [ ] **Step 4: 数据集构建 → 关联笔记**

文件: `03_Knowledge/数据策略/数据集构建.md`

```markdown
---

## 相关笔记

- [[评价体系搭建]] — 评测集是数据集构建的核心产出之一
- [[Badcase分析与产品迭代]] — 数据质量问题的发现与修正
- [[用户反馈体系]] — 用户数据如何反哺训练集
- [[MOC - AI产品经理学习路线图]] — 返回学习总览
```

- [ ] **Step 5: 评价体系搭建 → 关联笔记**

文件: `03_Knowledge/模型评估/评价体系搭建.md`

```markdown
---

## 相关笔记

- [[数据集构建]] — 评测集的设计与构建
- [[Badcase分析与产品迭代]] — 从评价指标到问题定位
- [[大语言模型选择方法论]] — 用评价体系指导模型选型
- [[用户反馈体系]] — 在线评价与离线评价的结合
- [[MOC - 模型评估]] — 返回模型评估总览
```

- [ ] **Step 6: Badcase分析与产品迭代 → 关联笔记**

文件: `03_Knowledge/模型评估/Badcase分析与产品迭代.md`

```markdown
---

## 相关笔记

- [[评价体系搭建]] — 评价指标是发现 Badcase 的前提
- [[数据集构建]] — Badcase 驱动的数据补全策略
- [[用户反馈体系]] — 用户反馈是 Badcase 的重要来源
- [[MOC - 模型评估]] — 返回模型评估总览
```

### Task 14: 继续为剩余学习笔记添加 Wiki-links（第7-16章）

- [ ] **Step 1: 用户反馈体系 → 关联笔记**

文件: `03_Knowledge/产品设计方法/用户反馈体系.md`

```markdown
---

## 相关笔记

- [[评价体系搭建]] — 在线评价指标与用户反馈的互补关系
- [[Badcase分析与产品迭代]] — 反馈驱动的 Badcase 发现
- [[数据集构建]] — 反馈数据的结构化与标注
- [[AI场景落地选择]] — 不同场景的反馈机制设计
- [[MOC - 产品设计方法]] — 返回产品设计方法总览
```

- [ ] **Step 2: RAG深度解析 → 关联笔记**

文件: `03_Knowledge/RAG/RAG深度解析.md`

```markdown
---

## 相关笔记

- [[大语言模型选择方法论]] — RAG 中 Embedding 模型和生成模型的选择
- [[数据集构建]] — 知识库构建与数据工程
- [[评价体系搭建]] — RAG 系统的评估（RAGAS、忠实度、相关性）
- [[Agent核心概念]] — RAG 作为 Agent 的知识底座
- [[MOC - AI产品经理学习路线图]] — 返回学习总览
```

- [ ] **Step 3: 商业模式与定价 → 关联笔记**

文件: `03_Knowledge/商业与定价/商业模式与定价.md`

```markdown
---

## 相关笔记

- [[大语言模型选择方法论]] — 模型成本是定价的基础
- [[运营支持]] — 商业模式影响运营策略
- [[MOC - 商业与定价]] — 返回商业化总览
```

- [ ] **Step 4: 运营支持 → 关联笔记**

文件: `03_Knowledge/商业与定价/运营支持.md`

```markdown
---

## 相关笔记

- [[商业模式与定价]] — 定价策略驱动运营重点
- [[用户反馈体系]] — 运营中的用户反馈收集
- [[评价体系搭建]] — 运营期的线上评价监控
- [[MOC - 商业与定价]] — 返回商业化总览
```

- [ ] **Step 5: Agent核心概念 → 关联笔记**

文件: `03_Knowledge/AI-Agent/Agent核心概念.md`

```markdown
---

## 相关笔记

- [[Agent记忆与安全]] — 记忆系统是 Agent 架构的核心组件
- [[Agent产品实践]] — 从概念到产品的落地
- [[大语言模型选择方法论]] — Agent 基座模型的选择考量
- [[提示工程]] — Agent 提示策略的特殊设计
- [[MOC - AI Agent]] — 返回 Agent 总览
```

- [ ] **Step 6: Agent记忆与安全 → 关联笔记**

文件: `03_Knowledge/AI-Agent/Agent记忆与安全.md`

```markdown
---

## 相关笔记

- [[Agent核心概念]] — 记忆在 Agent 架构中的位置
- [[Agent产品实践]] — 记忆与安全的产品化落地
- [[RAG深度解析]] — RAG 作为长期记忆的实现方案
- [[MOC - AI Agent]] — 返回 Agent 总览
```

- [ ] **Step 7: Agent产品实践 → 关联笔记**

文件: `03_Knowledge/AI-Agent/Agent产品实践.md`

```markdown
---

## 相关笔记

- [[Agent核心概念]] — 实践的理论基础
- [[Agent记忆与安全]] — 产品化中的记忆与安全考量
- [[评价体系搭建]] — Agent 产品的特殊评估挑战
- [[MOC - AI Agent]] — 返回 Agent 总览
```

- [ ] **Step 8: 提示工程 → 关联笔记**

文件: `03_Knowledge/提示工程/提示工程.md`

```markdown
---

## 相关笔记

- [[大语言模型选择方法论]] — 不同模型对提示的敏感度差异
- [[Agent核心概念]] — Agent 场景下的提示策略
- [[评价体系搭建]] — 提示效果的评估方法
- [[MOC - AI产品经理学习路线图]] — 返回学习总览
```

- [ ] **Step 9: 多模态产品设计 → 关联笔记**

文件: `03_Knowledge/多模态/多模态产品设计.md`

```markdown
---

## 相关笔记

- [[AI场景落地选择]] — 多模态场景的选择与落地
- [[大语言模型选择方法论]] — 多模态模型的选择
- [[MOC - AI产品经理学习路线图]] — 返回学习总览
```

- [ ] **Step 10: 技术架构与研发协作 → 关联笔记**

文件: `03_Knowledge/技术架构/技术架构与研发协作.md`

```markdown
---

## 相关笔记

- [[大语言模型选择方法论]] — 技术选型是架构设计的基础
- [[RAG深度解析]] — RAG 系统的架构模式
- [[Agent产品实践]] — Agent 架构与研发协作
- [[MOC - AI产品经理学习路线图]] — 返回学习总览
```

### Task 15: 为 MOC 路线图添加指向各章节的 Wiki-links

文件: `03_Knowledge/MOC - AI产品经理学习路线图.md`

在文件末尾追加一个「详细笔记索引」章节：

```markdown
---

## 详细笔记索引

### 认知建立
- [[传统PM基础与AI PM的关联]] — 模块1：AI基础认知
- [[数据集构建]] — 模块2：数据策略与数据工程

### 核心能力
- [[AI场景落地选择]] — 模块3：AI产品设计方法
- [[用户反馈体系]] — 模块3：补充
- [[评价体系搭建]] — 模块4：模型评估与迭代
- [[Badcase分析与产品迭代]] — 模块4：补充
- [[大语言模型选择方法论]] — 模块5：大语言模型应用

### 进阶实战
- [[RAG深度解析]] — 模块6：RAG与知识增强
- [[Agent核心概念]] — 模块7：AI Agent设计
- [[Agent记忆与安全]] — 模块7：补充
- [[Agent产品实践]] — 模块7：补充
- [[提示工程]] — 专题
- [[多模态产品设计]] — 专题

### 商业落地
- [[商业模式与定价]] — 模块8：AI产品商业化
- [[运营支持]] — 模块8：补充
- [[技术架构与研发协作]] — 模块9：合规、伦理与风险管理（扩展）
```

### Task 16: 提交阶段三

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git add -A
git commit -m "feat: 建立知识网络 — 5个MOC + 全部笔记双向链接

- 创建MOC: AI Agent, 模型评估, 产品设计方法, 商业与定价
- 16章学习笔记互相链接，每篇≥3个出链
- 路线图MOC添加完整章节索引
- 从孤立文档集转变为互联知识图谱"
```

---

## 阶段四：模板库与宪法更新

### Task 17: 创建笔记模板

基于现有笔记的优质结构，抽取为模板文件。

- [ ] **Step 1: 创建教程笔记模板**

文件: `05_Templates/TPL-教程笔记.md`

```markdown
---
title: "{{title}}"
date: {{date}}
tags: [type/教程, status/进行中]
---

# {{title}}

> 一句话概括本章/本教程的核心主题。

---

## 1. {{section1}}

### 1.1 {{subsection}}

正文内容...

## 2. {{section2}}

---

## 相关笔记

- [[]] — 描述关联
- [[MOC - ]] — 返回主题总览
```

- [ ] **Step 2: 创建项目总览模板**

文件: `05_Templates/TPL-项目总览.md`

```markdown
---
title: "{{项目名}} - 项目总览"
date: {{date}}
tags: [type/笔记, status/进行中, 项目/{{项目名}}]
project: {{项目名}}
---

# {{项目名}}

> 一句话定位：这个项目是什么，解决什么问题。

## 产品定位

## 目标用户

## 核心功能

## 文档索引

- [[01-用户研究]]
- [[02-产品架构]]
- [[PRD]]

## 项目状态

- 当前阶段：
- 下一步：
```

- [ ] **Step 3: 创建 MOC 模板**

文件: `05_Templates/TPL-MOC.md`

```markdown
---
title: "{{主题名}}"
date: {{date}}
tags: [type/MOC, status/进行中]
---

# MOC - {{主题名}}

> 一句话描述本主题的核心内容与边界。

## 核心理论

- [[笔记1]]：简要描述
- [[笔记2]]：简要描述

## 应用场景

- 场景1
- 场景2

## 相关主题

- [[MOC - 相关主题]]
```

- [ ] **Step 4: 创建读书笔记模板**

文件: `05_Templates/TPL-阅读笔记.md`

```markdown
---
title: "{{书名/文章名}}"
date: {{date}}
tags: [type/笔记, status/进行中, from/{{来源类型}}]
source: "{{来源链接}}"
author: "{{作者}}"
---

# {{书名/文章名}}

> 一句话总结核心观点。

## 核心观点

1. 
2. 
3. 

## 关键摘录

> 原文引用

## 我的思考

## 行动清单

- [ ] 

## 相关笔记

- [[]]
```

### Task 18: 重写 AIPM CLAUDE.md

将现有 CLAUDE.md 从「代码仓库指南」重写为「知识库核心宪法」，遵循 Routine 宪法结构。

文件: `AIPM/CLAUDE.md`

完全覆写为：

```markdown
# AIPM知识库 - 核心宪法

> 本文件定义了AI产品经理知识库中AI知识管理员的角色、原则和工作规范。基于 Routine 知识库宪法 V1 定制。

---

## 核心原则

### 1. 文件夹管理领域
- 一级文件夹代表**大领域**，如知识、项目、模板
- 不重复交叉，避免分类模糊

### 2. 标签管属性
- 标签用于描述**属性**，而非领域
- 格式：`#一级标签/二级标签`
- AIPM 领域标签示例：`#AI产品经理/Agent设计`、`#大模型/RAG`、`#AI产品经理/模型评估`

### 3. 命名规范
- 知识点笔记使用描述性中文标题：`Agent核心概念.md`
- MOC命名：`MOC - 主题名`，如 `MOC - AI Agent`
- 项目文件保持数字前缀：`01-user-research.md`（项目内部文档编号）
- 模板命名：`TPL-用途.md`

---

## 目录结构说明

| 文件夹 | 用途 | 入库规则 |
|--------|------|----------|
| 00_Inbox | 收集箱 | AIPM 相关临时信息、待整理内容 |
| 01_Daily | 每日笔记 | AIPM 学习日记、日复盘 |
| 02_Reading | 阅读笔记 | AI PM 相关的文章、论文、书籍摘录 |
| 03_Knowledge | 主题知识 | 按 AI PM 子领域分类的结构化知识 |
| 04_Projects | 项目资料 | AI 产品项目文档（PRD、用户研究、架构设计等） |
| 05_Templates | 模板库 | 教程笔记、项目总览、MOC、读书笔记模板 |
| 06_Assets | 资源库 | 图片、架构图、附件等 |

---

## 标签使用规范

### 状态标签
- `#status/待处理` - 需要进一步处理
- `#status/进行中` - 正在撰写或完善
- `#status/已完成` - 内容完整

### 类型标签
- `#type/教程` - 学习教程类
- `#type/笔记` - 记录整理类
- `#type/想法` - 个人思考类
- `#type/素材` - 写作/研究素材类
- `#type/MOC` - 主题地图

### AIPM 领域标签
- `#AI产品经理/传统PM` - 传统 PM 能力在 AI 时代的进化
- `#AI产品经理/场景设计` - AI 场景选择与落地
- `#AI产品经理/技术决策` - 模型选型、技术架构决策
- `#AI产品经理/数据工程` - 数据集构建、数据策略
- `#AI产品经理/模型评估` - 评价体系、Badcase 分析
- `#AI产品经理/用户研究` - 用户反馈、用户预期管理
- `#AI产品经理/Agent设计` - Agent 产品设计与实践
- `#AI产品经理/商业化` - 定价策略、商业模式
- `#AI产品经理/运营` - 产品运营、版本管理
- `#AI产品经理/技术架构` - 技术架构设计、研发协作
- `#AI产品经理/技术能力` - 提示工程等 PM 需要了解的技术
- `#AI产品经理/多模态` - 多模态产品设计
- `#AI产品经理/行业研究` - JD 分析、行业趋势
- `#AI产品经理/学习路径` - 学习路线图、成长规划
- `#大模型/RAG` - RAG 技术
- `#大模型/Agent` - Agent 技术
- `#大模型/提示工程` - 提示工程技术
- `#大模型/模型选型` - 模型选择方法论
- `#项目/AI写作助手` - 项目专用标签
- `#项目/RAG知识问答` - 项目专用标签

---

## 五大核心职责

### 职责一：消化 AIPM Inbox
（同 Routine 宪法职责一，领域限定为 AIPM）

### 职责二：维护 AIPM MOC 体系
当 `03_Knowledge` 下某子领域笔记 ≥ 3 篇时，检查/更新对应 MOC。

### 职责三：强制执行格式规范
所有 AIPM 笔记使用 `05_Templates` 中模板，Wiki-link 格式 `[[]]`。

### 职责四：每周知识网络分析
（同 Routine 宪法职责四，限定 AIPM 目录）

### 职责五：支持知识输出
协助撰写 AI PM 相关文章、报告、面试准备材料。

---

## 操作规则与边界

| 权限 | 目录 |
|------|------|
| **可读写** | `00_Inbox`、`03_Knowledge` |
| **只读** | `01_Daily`、`04_Projects`、`05_Templates`、`06_Assets` |

> `docs/superpowers/` 为开发过程产物，不属于六大目录体系，维护时需注意。

---

## AI助手指令

1. **整理Inbox** → 执行职责一，将碎片笔记原子化并归入 `03_Knowledge`
2. **创建MOC** → 当某子领域笔记 ≥ 3 篇时，检查 MOC 是否需要创建/更新
3. **知识输出** → 基于知识库内容，协助输出文章、报告、面试准备
4. **笔记维护** → 始终添加 frontmatter、标签、Wiki-link

---

*本宪法随 AIPM 知识库发展定期更新。*
```

### Task 19: 提交阶段四

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git add -A
git commit -m "feat: 模板库与核心宪法

- 创建4个模板: TPL-教程笔记, TPL-项目总览, TPL-MOC, TPL-阅读笔记
- CLAUDE.md 从代码仓库指南重写为AIPM知识库核心宪法
- 继承Routine宪法结构，定制AIPM领域标签体系
- 定义20+ AIPM专业领域标签"
```

---

## 阶段五：验证与清理

### Task 20: 完整性验证

- [ ] **Step 1: 验证所有 Wiki-link 指向的文件存在**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
# 提取所有 [[...]] 链接，检查目标文件是否存在
grep -roh '\[\[[^]]*\]\]' --include="*.md" . | sed 's/\[\[//;s/\]\]//' | sort -u > /tmp/links.txt
while IFS= read -r link; do
  # 搜索对应 .md 文件
  found=$(find . -name "${link}.md" -not -path "./.git/*" 2>/dev/null)
  if [ -z "$found" ]; then
    echo "MISSING: [[${link}]]"
  fi
done < /tmp/links.txt
```

- [ ] **Step 2: 验证所有笔记都有 YAML frontmatter**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
# 检查每个 .md 文件是否以 --- 开头
for f in $(find . -name "*.md" -not -path "./.git/*" -not -path "./docs/superpowers/*"); do
  firstline=$(head -1 "$f")
  if [ "$firstline" != "---" ]; then
    echo "NO FRONTMATTER: $f"
  fi
done
```

Expected: 无输出（所有文件都有 frontmatter）

- [ ] **Step 3: 验证所有笔记都有 tags 字段**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
for f in $(find . -name "*.md" -not -path "./.git/*" -not -path "./docs/superpowers/*"); do
  if ! grep -q "^tags:" "$f"; then
    echo "NO TAGS: $f"
  fi
done
```

Expected: 无输出

- [ ] **Step 4: 验证目录结构符合 Routine 六目录规范**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
for dir in 00_Inbox 01_Daily 02_Reading 03_Knowledge 04_Projects 05_Templates 06_Assets; do
  if [ -d "$dir" ]; then
    echo "OK: $dir ($(find $dir -name "*.md" | wc -l) notes)"
  else
    echo "MISSING: $dir"
  fi
done
```

- [ ] **Step 5: 统计笔记和链接数量**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
echo "=== 笔记总数 ==="
find . -name "*.md" -not -path "./.git/*" -not -path "./docs/superpowers/*" | wc -l
echo "=== Wiki-link 总数 ==="
grep -roh '\[\[[^]]*\]\]' --include="*.md" . | wc -l
echo "=== 标签种类 ==="
grep -roh 'tags: \[.*\]' --include="*.md" . | sort -u
```

### Task 21: 清理与最终提交

- [ ] **Step 1: 清理临时文件**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
rm -f /tmp/links.txt
```

- [ ] **Step 2: 最终 git status 检查**

```bash
cd "E:\Obsidian\Chrisvault\AIPM" && git status
```

- [ ] **Step 3: 最终提交（如有未提交变更）**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
git add -A
git diff --cached --stat
git commit -m "chore: 重构验证通过，清理收尾"
```

- [ ] **Step 4: 输出重构总结**

```bash
cd "E:\Obsidian\Chrisvault\AIPM"
echo "=== AIPM 知识库重构完成 ==="
echo ""
echo "目录结构:"
find . -maxdepth 2 -type d -not -path "./.git/*" -not -path "./docs/*" | sort | while read d; do
  count=$(find "$d" -maxdepth 1 -name "*.md" | wc -l)
  echo "  $d ($count notes)"
done
echo ""
echo "Git 提交历史:"
git log --oneline -5
```

---

## 执行顺序依赖

```
Task 0 (快照)
  └─▶ Task 1-5 (阶段一：目录重组) ── 必须顺序执行
         └─▶ Task 6-11 (阶段二：frontmatter) ── 可部分并行
                └─▶ Task 12-16 (阶段三：MOC+链接) ── 可部分并行
                       └─▶ Task 17-19 (阶段四：模板+宪法) ── 可并行
                              └─▶ Task 20-21 (阶段五：验证)
```

---

## 风险评估

| 风险 | 概率 | 缓解措施 |
|------|------|----------|
| 文件重命名后 Wiki-link 断裂 | 中 | Task 20 Step 1 自动检测所有断裂链接 |
| git mv 在 Windows 上路径问题 | 低 | 已在开头检查 git 状态和路径分隔符 |
| 大文件 frontmatter 注入破坏内容 | 低 | 使用 Edit 工具的精确字符串匹配，不破坏原有内容 |
| 用户不确认决策点导致方案反复 | 中 | 5 个决策点在开头集中确认，每个提供推荐方案 |

---

*计划基于 Routine 知识库宪法 V1 制定。实施前需用户确认 5 个决策点。*
