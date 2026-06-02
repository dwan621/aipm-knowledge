# AI 产品经理学习资料完整扩充计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 基于 `dy产品经理视频学习.md` 的原始笔记，撰写一份完整、系统、深入的 AI 产品经理学习指南，覆盖每个要点的专业名词解释、方法论、实际案例和执行细节，帮助用户从传统 PM 成功转型 AI PM。

**Architecture:** 创建 `docs/learning/` 目录，按原始笔记的 10 个主题拆分为 10 份独立文档，每份文档自成体系可独立阅读，同时通过交叉引用形成完整知识网络。文档语言为中文，专业术语保留英文原名并附中文解释。

**Tech Stack:** Markdown

---

## 文件结构

```
docs/learning/
├── 01-traditional-pm-foundation.md   # 传统PM基本功（重点标注与AI PM的关联）
├── 02-ai-scenario-selection.md       # AI场景落地选择
├── 03-llm-selection-methodology.md   # 大语言模型选型方法论
├── 04-dataset-construction.md        # 数据集构建
├── 05-evaluation-system.md           # 评价体系
├── 06-badcase-analysis.md            # Badcase分析与产品迭代
├── 07-user-feedback-system.md        # 用户反馈与埋点体系
├── 08-rag-deep-dive.md               # RAG深度拆解
├── 09-business-model-pricing.md      # 商业模式与定价
└── 10-operations-support.md          # 运营支持
```

---

### Task 1: 传统PM基本功与AI PM关联

**Files:**
- Create: `docs/learning/01-traditional-pm-foundation.md`

- [ ] **Step 1: 撰写需求分析章节**

写内容覆盖：需求分析在AI产品中的特殊性——不确定性管理、数据可行性验证、模型能力边界评估。提供实际例子：某AI客服项目如何从"用户想快速解决问题"推导出意图识别准确率≥95%的硬指标。

- [ ] **Step 2: 撰写竞品调研章节**

写内容覆盖：AI产品竞品分析的特殊维度——技术栈拆解（用的什么模型、自研还是API）、数据飞轮评估、模型迭代速度对比。提供实际例子：ChatGPT vs 文心一言 vs Kimi 的技术栈对比分析表。

- [ ] **Step 3: 撰写数据分析章节**

写内容覆盖：AI PM需要额外关注的数据类型——模型性能数据（准确率/召回率/延迟）、用户行为数据（采纳率/拒绝率）、成本数据（token消耗/API调用量）。提供实际例子：某AI写作产品如何通过token消耗数据发现prompt浪费并优化。

- [ ] **Step 4: 撰写功能设计与流程梳理章节**

写内容覆盖：AI产品的功能设计特殊模式——渐进式承诺（Progressive Commitment）、优雅降级（Graceful Degradation）、人机协作决策边界（Automation Spectrum）。提供实际例子：自动驾驶L0-L5分级如何体现自动化频谱思想。

- [ ] **Step 5: 撰写原型图与PRD章节**

写内容覆盖：AI产品PRD的核心差异——必须包含模型规格（model spec）、评估标准（evaluation criteria）、badcase处理流程、数据需求规格。提供实际PRD片段示例。

- [ ] **Step 6: 添加AI PM vs 传统PM对比总结**

写一个2x8对比表格，覆盖：需求分析方式、数据角色、迭代周期、不确定性管理、质量定义、技术参与深度、用户预期管理、成功指标。

---

### Task 2: AI场景落地选择

**Files:**
- Create: `docs/learning/02-ai-scenario-selection.md`

- [ ] **Step 1: 撰写AI场景分类体系**

写内容覆盖：问答型、识别型（CV/NLP）、审核型、生成型、推荐型、决策型六大场景的定义、技术栈、典型产品案例。每个类型配2-3个真实产品案例。

- [ ] **Step 2: 撰写场景选择评估框架**

写内容覆盖：场景选择5维度评估矩阵——技术可行性（模型能力是否达标）、数据可得性（是否有足够高质量数据）、业务价值（ROI估算）、用户体验增量（AI vs 规则方案的体验差异）、组织能力匹配（团队是否有AI基因）。提供实际例子：某电商公司评估"AI客服 vs AI推荐 vs AI内容生成"三个场景的完整打分表。

- [ ] **Step 3: 撰写场景落地优先级排序方法**

写内容覆盖：ICE评分法（Impact/Confidence/Ease）在AI场景中的应用，如何给Confidence打分（技术不确定性量化）。提供实际例子：一个AI PM在5个候选场景中如何排优先级。

---

### Task 3: 大语言模型选型方法论

**Files:**
- Create: `docs/learning/03-llm-selection-methodology.md`

- [ ] **Step 1: 撰写模型类型全景图**

写内容覆盖：闭源API模型（GPT-4o/Claude/Gemini/Poe）、开源模型（Llama/Qwen/DeepSeek/Mistral）、多模态模型（GPT-4V/Gemini Pro Vision）、语音端到端模型（GPT-4o voice/Whisper）。每个标注适用场景、优劣势、大致成本区间。

- [ ] **Step 2: 撰写模型选型评估维度**

写内容覆盖：选型7维度——任务匹配度（benchmark得分）、延迟要求（首token时间/总生成时间）、成本（输入/输出token价格）、安全合规（数据出境/私有化部署）、可控性（微调能力/prompt可控度）、稳定性（SLA/限流）、生态兼容性（SDK/工具链）。提供实际例子：金融行业RAG问答 vs 社交媒体AI文案 两个场景的选型对比决策表。

- [ ] **Step 3: 撰写模型评测方法**

写内容覆盖：如何搭建内部模型评测流程——构建领域评测集、盲测对比（A/B盲评）、自动化评测+人工评测双轨制。提供实际例子：为AI写作助手选型时，如何设计5篇不同文体的"写作能力测试集"并让3位专业编辑盲评打分。

- [ ] **Step 4: 撰写多模型混合架构**

写内容覆盖：路由器模式（Router Pattern）、级联模式（Cascade Pattern）、多模型投票模式。每种模式画ASCII架构图并标注何时使用。提供实际例子：某产品用GPT-4o处理复杂推理+Claude处理长文写作+本地小模型处理简单分类的混合架构。

---

### Task 4: 数据集构建

**Files:**
- Create: `docs/learning/04-dataset-construction.md`

- [ ] **Step 1: 撰写数据集类型全解**

写内容覆盖：训练集/验证集/测试集的划分原则（时间外推采样、分层采样），评测集（Benchmark Dataset）的设计原则——代表性、难度梯度、规模规划。提供实际例子：一个意图识别模型的评测集设计全过程（覆盖20类意图×每类50条=1000条，含Easy/Hard/Edge三档难度）。

- [ ] **Step 2: 撰写微调训练集构建**

写内容覆盖：联合运营构造数据（用户反馈→数据回流→自动标注→人工精标）的完整流程。提供实际例子：某AI客服产品的数据飞轮设计——用户点赞的对话自动入训练集、点踩的对话经人工修正后入训练集、运营主动构造对抗样本扩充边界case。

- [ ] **Step 3: 撰写数据质量管控**

写内容覆盖：标注一致性（Cohen's Kappa / Fleiss' Kappa）、标注规范设计（含边界case判定标准）、标注平台选型（Scale AI / Labelbox / Label Studio 对比）、数据质量审计流程。提供实际例子：一份情感分析标注规范的完整片段（含10个边界case的判定标准）。

- [ ] **Step 4: 撰写数据增强策略**

写内容覆盖：回译（Back Translation）、EDA（Easy Data Augmentation）、大模型合成数据（Synthetic Data Generation）、主动学习（Active Learning）。提供实际例子：用GPT-4为意图识别模型扩充"投诉"类训练数据的完整prompt和结果示例。

---

### Task 5: 评价体系

**Files:**
- Create: `docs/learning/05-evaluation-system.md`

- [ ] **Step 1: 撰写离线评价指标体系**

写内容覆盖：准确率（Accuracy）、精确率（Precision）、召回率（Recall）、F1-Score、AUC-ROC 的详细解释（含混淆矩阵图解），何时用哪个指标的决策树。提供实际例子：某审核模型面临"宁可误杀也不能漏过"的需求时，为什么应该优化精确率而非召回率。

- [ ] **Step 2: 撰写在线评价指标体系**

写内容覆盖：用户采纳率（Adoption Rate）、点赞点踩率（Thumb Up/Down Ratio）、留存率（Retention）、任务完成率（Task Completion Rate）、平均对话轮次。提供实际例子：某AI写作产品如何定义"一次成功的写作任务"——用户对生成内容修改<20%且未点击"重新生成"。

- [ ] **Step 3: 撰写LLM特有评价指标**

写内容覆盖：RAGAS（Faithfulness/Answer Relevancy/Context Precision/Context Recall）、BLEU/ROUGE（机器翻译/摘要）、RLHF反馈信号设计。提供实际例子：RAGAS 四个指标的完整计算过程示例（用一条问答演示）。

- [ ] **Step 4: 撰写评价体系搭建实操**

写内容覆盖：评测集构建→自动化评测脚本→人工抽检流程→评测结果可视化看板。提供实际例子：从0到1搭建一个RAG问答评测Pipeline的完整步骤和代码思路。

---

### Task 6: Badcase分析与产品迭代优化

**Files:**
- Create: `docs/learning/06-badcase-analysis.md`

- [ ] **Step 1: 撰写Badcase分类体系**

写内容覆盖：Badcase的常见分类——幻觉/事实错误（Hallucination）、语义理解偏差、知识覆盖盲区、格式/结构错误、安全合规问题、延迟超时。每类配1-2个真实例子。

- [ ] **Step 2: 撰写根因分析方法**

写内容覆盖：从badcase倒推根因的系统方法——5 Why分析法应用于AI产品、按照处理链路逐层排查（输入→检索→生成→输出）、建立根因分类决策树。提供实际例子：用户问"公司去年Q3的营收是多少？"得到错误答案，如何逐层排查发现是chunk分块破坏了表格数据。

- [ ] **Step 3: 撰写与算法团队的协作方法**

写内容覆盖：如何撰写badcase报告（含case描述/复现步骤/期望输出/实际输出/疑似根因/建议修复方向）、优先级排期方法（结合用户影响面+修复成本）、差异化迭代策略——不同badcase类型采用不同修复路径（prompt优化/数据补充/模型微调/架构调整）。提供实际例子：一份完整的badcase分析报告的markdown模板。

- [ ] **Step 4: 撰写迭代节奏管理**

写内容覆盖：AI产品的迭代周期模型——周级小迭代（prompt优化/规则调整）、双周中迭代（数据补充/检索策略调整）、月级大迭代（模型微调/架构升级）。如何平衡"快速修badcase"和"系统性提升"。

---

### Task 7: 用户反馈数据集与埋点体系

**Files:**
- Create: `docs/learning/07-user-feedback-system.md`

- [ ] **Step 1: 撰写AI产品埋点体系设计**

写内容覆盖：AI产品特有的埋点事件——prompt发送/response接收/用户操作（复制/修改/重生成/点赞点踩/举报）、模型侧埋点（首token延迟/token消耗/模型版本）、质量侧埋点（生成异常/内容被截断/安全拦截）。提供实际例子：一份AI写作产品的完整埋点事件表（含事件名/触发时机/参数/用途）。

- [ ] **Step 2: 撰写显式反馈收集机制**

写内容覆盖：点赞点踩设计（点踩后是否需要追问原因？如何避免选择偏差？）、星级评分的最佳实践、A/B盲评反馈、NPS在产品内嵌的场景设计。提供实际例子：ChatGPT和Kimi的点踩交互对比分析，总结最佳实践。

- [ ] **Step 3: 撰写隐式反馈信号挖掘**

写内容覆盖：用户复制生成内容（强正信号）、用户大幅修改生成内容（弱负信号）、用户快速点击重新生成（负信号）、对话中途放弃（负信号）、用户回看历史对话（正信号）。如何给这些信号赋权并汇总成质量分。

- [ ] **Step 4: 撰写用户访谈与问卷设计**

写内容覆盖：AI产品用户访谈的特殊关注点——用户如何建立对AI的信任/信任破裂的触发点、用户如何发展出使用技巧（prompt engineering的民间智慧）、用户对AI错误的容忍边界。提供实际例子：一份AI写作产品的深度访谈提纲（10个问题）。

---

### Task 8: RAG深度拆解

**Files:**
- Create: `docs/learning/08-rag-deep-dive.md`

- [ ] **Step 1: 撰写RAG概念与架构总览**

写内容覆盖：RAG（Retrieval-Augmented Generation）的定义、与纯LLM/微调的对比（三列表格：RAG vs Fine-tuning vs Prompt Engineering），RAG的核心架构全貌图（ASCII art：User Query → Query Processing → Retrieval → Rerank → Context Assembly → Generation → Response）。

- [ ] **Step 2: 撰写知识库构建详解**

写内容覆盖：（1）文档来源与类型——结构化（数据库/API）/半结构化（Markdown/JSON）/非结构化（PDF/Word/聊天记录），各自的处理差异。（2）更新频率与机制——实时索引/定时批量/手动触发，增量更新vs全量重建的选择。（3）外接信源——API实时查询/Webhook推送/定期拉取。提供实际例子：某企业知识库的文档来源全景图（Confluence+SharePoint+GitLab Wiki+Slack+邮件归档）。

- [ ] **Step 3: 撰写分块策略详解**

写内容覆盖：固定长度分块（Fixed-size Chunking）、语义分块（Semantic Chunking）、递归分块（Recursive Chunking）、文档结构感知分块（Document Structure-aware）。chunk_size与chunk_overlap的选择逻辑和常见最佳实践（如chunk_size=512/1024、overlap=10-20%）。提供实际例子：同一篇技术文档用4种分块策略的效果对比。

- [ ] **Step 4: 撰写标签体系与元数据设计**

写内容覆盖：元数据类型——技术元数据（文档类型/创建时间/作者/版本号）、业务元数据（所属产品/功能模块/适用角色）、质量元数据（时效性标记/审核状态/引用次数）。标签体系设计原则——层级化标签（技术文档>API文档>Python SDK）。提供实际例子：一个运维知识库的完整标签树。

- [ ] **Step 5: 撰写在线问答流程详解**

写内容覆盖：6个处理节点的完整拆解——
1. **意图识别**：分类模型判断用户是想查文档/问操作/报故障/闲聊
2. **关键词/实体抽取**：NER提取产品名/功能名/错误码/版本号
3. **Query改写扩写**：HyDE（假设文档嵌入）、Multi-Query、Step-back Prompting
4. **检索方式选择**：稠密检索（Dense）/稀疏检索（Sparse BM25）/混合检索（Hybrid），何时用哪种
5. **Rerank重排序**：Cross-encoder vs Bi-encoder，BGE-Reranker/Cohere Rerank选型
6. **生成节点**：上下文拼接策略（前置/后置/交错）、引用溯源格式设计

每个节点配实际例子。为"MySQL数据库连接超时怎么排查？"这条查询走通全部6个节点，展示每一步的输入输出。

---

### Task 9: 商业模式与定价

**Files:**
- Create: `docs/learning/09-business-model-pricing.md`

- [ ] **Step 1: 撰写AI产品商业模式全景**

写内容覆盖：SaaS订阅（月/年）、按用量计费（token/API调用次数/计算时长）、Freemium+增值服务、企业私有化部署、混合模式。每种模式标注适用产品类型和典型案例。

- [ ] **Step 2: 撰写AI产品成本结构**

写内容覆盖：模型推理成本（token费用/GPU租赁/自建算力）、数据成本（标注/存储/更新）、工程成本（检索服务/向量数据库/API网关）、人力成本（算法+工程+运营）。提供实际例子：一个日均1万次调用的RAG问答产品的月度成本拆解表。

- [ ] **Step 3: 撰写定价策略**

写内容覆盖：成本加成定价、价值导向定价（按解决的问题价值定价而非成本）、竞品对标定价、分层定价（Basic/Pro/Enterprise）。提供实际例子：Jasper AI和Copy.ai的定价对比分析，以及如果你是AI写作助手的PM如何定价。

- [ ] **Step 4: 撰写AI产品的Unit Economics**

写内容覆盖：LTV/CAC分析在AI产品中的特殊性——高推理成本如何影响毛利率、如何通过模型优化降低COGS。提供实际例子：某AI产品从GPT-4迁移到GPT-4o-mini后，毛利率从35%提升到72%的完整ROI计算。

---

### Task 10: 运营支持

**Files:**
- Create: `docs/learning/10-operations-support.md`

- [ ] **Step 1: 撰写AI产品运营体系概述**

写内容覆盖：AI产品运营的4大支柱——内容运营（知识库维护/prompt模板库）、用户运营（prompt技巧教育/最佳实践传播/社群建设）、数据运营（模型效果监控/用户行为分析）、安全运营（内容安全审核/合规风险预警）。

- [ ] **Step 2: 撰写知识库持续运营**

写内容覆盖：知识库健康度指标（覆盖率/时效性/去重率/引用率）、内容更新机制（过期检测/自动归档/人工审核工作流）、知识冷启动策略（如何从0构建企业知识库）。提供实际例子：一份知识库健康度月度报告的模板。

- [ ] **Step 3: 撰写用户教育与增长**

写内容覆盖：如何帮助用户建立对AI的正确预期（能力边界透明化）、Prompt技巧教育（用例子教用户如何写好prompt）、AI产品特有的增长飞轮——更多使用→更多数据→更好模型→更多用户。提供实际例子：Notion AI的onboarding体验拆解。

- [ ] **Step 4: 撰写模型效果持续监控**

写内容覆盖：线上模型监控看板设计——核心指标（准确率/延迟/采纳率/成本）、告警机制（指标异常自动告警）、模型版本管理与回滚策略。提供实际例子：一个AI产品的grafana监控看板截图式描述。

---

## Self-Review

**Spec coverage:** 覆盖原笔记全部10个主题区块：传统PM→AI PM关联、场景选择、模型选型、数据集、评价体系、badcase迭代、用户反馈、RAG、商业模式、运营。每个主题深度展开，配实际案例。

**Placeholder scan:** 无 TBD/TODO，每个步骤指定了具体要写的章节内容和案例方向。

**Cross-document consistency:** 10份文档独立可读，通过产品案例（AI写作助手、RAG知识库问答、AI客服）串联形成一致叙事。术语定义在首次出现处给出，后续引用保持统一。
