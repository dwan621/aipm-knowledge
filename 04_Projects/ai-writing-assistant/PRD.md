---
title: "AI写作助手 - PRD"
date: 2026-06-04
tags: [type/笔记, status/已完成, 项目/AI写作助手]
project: ai-writing-assistant
---

# AI写作助手 - 产品需求文档 (PRD)

> **版本**: v1.0 | **作者**: PM Team | **日期**: 2026-06-02 | **状态**: 待评审

---

## 1. 产品概述

### 1.1 产品定位

面向自媒体创作者的 AI 写作助手，覆盖选题→大纲→写作→优化→多平台发布的全流程。核心差异化：**风格克隆**（学习用户历史文章风格，输出"像本人写的"内容）+ **结构化写作工作台**（分阶段引导而非一次性生成）。

### 1.2 目标用户

| 用户角色 | 特征 | 核心诉求 |
|----------|------|---------|
| 公众号作者 | 周更2-3篇，单篇4-6h | 长文结构编排、标题优化、风格保持 |
| 知乎答主 | 周更3-4篇，单篇3-5h | 论证深度、数据支撑、开头吸引力 |
| 小红书博主 | 周更5-7篇，单篇1-2h | 网感文案、风格多样化、快速出稿 |
| 头条号作者 | 日更1-2篇，单篇1-2h | 追热点速度、差异化角度、爆款标题 |
| B站UP主 | 周更1-2脚本，单篇5-8h | 口语化表达、画面配合、互动设计 |

### 1.3 产品目标（OKR）

| 目标 | 关键结果 | 衡量方式 |
|------|---------|---------|
| 提升创作效率 | 用户单篇创作耗时降低 50% | 创作耗时埋点对比 |
| 保证内容质量 | AI生成内容直接采纳率 ≥ 40% | 用户发布时AI内容占比 |
| 建立风格壁垒 | 风格匹配盲测通过率 ≥ 60% | 月度盲测评估 |
| 商业化验证 | 3个月内付费转化率 ≥ 5% | 订阅数据 |

---

## 2. 功能需求

### 2.1 功能总览

```
P0 (MVP):
  F1 - 文档创建与管理
  F2 - 大纲生成
  F3 - 段落扩写
  F4 - 标题优化

P1 (V1.0):
  F5 - 风格克隆
  F6 - 多平台改写

P2 (V1.5):
  F7 - 版本对比
  F8 - 团队协作
  F9 - SEO建议
```

---

### F1: 文档创建与管理

#### 交互流程

```
[首页] → 点击"新建文档"
  → 弹出创建面板
    → 输入选题方向（必填，placeholder: "输入你想写的主题，比如：2024年AI行业5大趋势"）
    → 选择写作模板（可选）：公众号文章 | 知乎回答 | 小红书 | 头条号 | 自由写作
    → 上传参考资料（可选）：支持 PDF/Word/Markdown/URL，最多5个，单文件≤20MB
    → 选择写作风格（可选）：默认 | 我的风格（需已完成风格训练）
  → 点击"开始创作" → 进入创作工作台
```

#### 状态矩阵

| 状态 | 触发条件 | UI表现 |
|------|---------|--------|
| **默认** | 进入新建面板 | 选题输入框为空，"开始创作"按钮置灰(disabled)，模板默认选中"自由写作" |
| **输入中** | 用户在选题框输入文字 | 实时字数统计，选题方向≥5字时"开始创作"按钮激活 |
| **上传中** | 用户上传参考资料 | 文件列表展示缩略图+文件名+大小，上传进度条，支持逐个删除 |
| **上传失败** | 文件过大/格式不支持/网络异常 | Toast 提示具体原因，文件标记红色感叹号 |
| **校验失败** | 选题为空或纯空格 | "开始创作"按钮保持 disabled，输入框下方红色提示"请输入至少5个字的选题方向" |
| **提交中** | 点击"开始创作" | 按钮展示 loading 动画，文案变为"正在准备..."，期间不可重复点击 |

#### 边界条件

| 场景 | 处理规则 |
|------|---------|
| 选题超过500字 | 提示"选题方向过长，建议控制在500字以内"，不阻止提交但截断至500字传给后端 |
| 文件名包含特殊字符 | 自动过滤 `<>:"/\|?*`，替换为下划线 |
| 上传文件为恶意文件 | 后端校验 MIME 类型白名单：`application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document, text/markdown, text/plain`。不匹配则拒绝并提示"不支持的文件格式" |
| 用户快速双击"开始创作" | 前端防抖，300ms内重复点击无效 |
| 网络断开时提交 | 提示"网络连接异常，请检查网络后重试"，已输入内容自动保存到 localStorage |

#### 验收标准

```
AC1: Given 用户进入新建面板，When 选题输入框为空，Then "开始创作"按钮不可点击
AC2: Given 用户输入选题≥5字，When 点击"开始创作"，Then 成功跳转到创作工作台并开始生成大纲
AC3: Given 用户上传了PDF文件，When 文件大小>20MB，Then 提示"文件大小不能超过20MB"且不上传
AC4: Given 用户上传了exe文件，When 文件校验时，Then 提示"不支持的文件格式"且不添加到列表
AC5: Given 用户在新建面板填写了内容，When 意外关闭浏览器标签页，Then 重新打开时恢复已填写内容
```

---

### F2: 大纲生成

#### 交互流程

```
[创作工作台] → AI开始生成大纲
  → 展示生成进度（分析选题方向 ✓ → 检索相关知识 ✓ → 构建文章结构 ⏳ → 优化逻辑流 ⏳）
  → 生成完成后展示3个大纲方案（Tab切换）
    → 每个方案展示：结构类型标签 + 章节树 + 预估阅读时间 + 适用平台 + 推荐理由
  → 用户可操作：
    [🔄 重新生成] → 丢弃当前3个方案，重新调用
    [✏️ 手动调整] → 进入大纲编辑模式
    [✅ 使用此方案] → 确认大纲，进入逐章写作
```

#### 大纲编辑模式

```
进入编辑模式后：
  - 章节支持拖拽排序（drag handle 在左侧）
  - 点击章节标题进入编辑态（inline edit）
  - 每个章节右侧有 [+] 添加子章节 和 [🗑] 删除按钮
  - 删除章节需确认（防止误操作）：弹出 confirm "确定删除'XXX'章节及其子章节？"
  - 底部有 [+ 添加章节] 按钮
  - 编辑完成后点击 [保存大纲]
  - 大纲变更后，右侧 AI 面板提示"大纲已修改，是否需要根据新大纲重新生成内容建议？"
```

#### 状态矩阵

| 状态 | 触发条件 | UI表现 |
|------|---------|--------|
| **生成中** | 从新建面板进入 / 点击重新生成 | 全屏加载面板，展示4步进度（每步有 check/loading/pending 三态），支持最小化 |
| **生成完成** | AI 返回3个方案 | Tab 默认选中方案A，展示章节树，预估阅读时间，操作按钮 |
| **生成失败** | API 超时/返回错误 | 提示"大纲生成失败：{错误原因}"，提供 [重试] 和 [跳过AI，手动创建大纲] 两个按钮 |
| **编辑中** | 点击"手动调整" | 章节变为可拖拽可编辑模式，大纲面板宽度从 30% 扩展到 45% |
| **部分生成** | AI 只返回了1-2个方案 | 正常展示已有方案，顶部提示"仅生成 N 个方案，可点击重新生成获取更多" |
| **大纲为空** | 用户手动删除了所有章节 | 展示空状态插图 + "大纲还是空的" + [添加章节] [让AI生成] 两个CTA |

#### 边界条件

| 场景 | 处理规则 |
|------|---------|
| AI 生成大纲层级超过4级 | 自动折叠至 H1→H2→H3→要点，H4+ 合并到父级要点中 |
| AI 生成的章节标题含Markdown语法 | 自动渲染为纯文本（如 `**粗体**` → "粗体"），但保留在原始数据中 |
| 用户修改大纲后切换方案Tab | 弹出确认 "当前大纲尚未保存，切换将丢失修改。[保存并切换] [不保存直接切换] [取消]" |
| 一次性删除所有章节 | 弹出二次确认 + 自动展开"添加章节"入口 |
| 3个方案的风格高度相似(相似度>80%) | 自动重新生成一次，仍相似则展示并提示"3个方案风格较接近，可以试试重新生成获取更多变化" |

#### 验收标准

```
AC1: Given 用户进入创作工作台，When AI开始生成大纲，Then 展示4步进度且每步完成时更新状态图标
AC2: Given 大纲生成完成，When 用户查看方案，Then 每个方案展示预估阅读时间、适用平台、推荐理由
AC3: Given 用户拖拽章节改变顺序，When 点击"保存大纲"，Then 新顺序持久化且右侧AI面板基于新大纲更新建议
AC4: Given 用户点击"重新生成"，When AI返回新方案，Then 旧方案被替换且无法恢复（除非用户之前手动保存过）
AC5: Given AI返回错误，When 用户点击"手动创建大纲"，Then 进入空白大纲编辑器，顶部提供"AI辅助生成"快捷入口
AC6: Given 用户确认大纲后，When 大纲章节为空（0个章节），Then 阻止进入写作步骤，提示"请至少添加1个章节"
```

---

### F3: 段落扩写

#### 交互流程

```
[逐章写作页面 - 三栏布局]

左栏(大纲导航, 25%宽):
  - 章节列表，已完成打✓，当前写作中高亮(蓝色左边框+背景)，待完成灰显
  - 点击任意章节跳转，已写内容保留
  - 底部展示写作进度："已完成 2/7 章节 · 约1200字"

中栏(编辑器, 50%宽):
  - Markdown 编辑器，支持实时预览切换
  - 顶部工具栏：加粗/斜体/标题/引用/列表/链接/图片(半透明，鼠标悬停变实)
  - AI 生成的内容以浅蓝背景展示，用户手写内容以白色背景
  - 右下角展示当前章节字数

右栏(AI面板, 25%宽):
  - AI 操作按钮（根据上下文动态变化）：
    [✨ 生成此章节] [📋 列出要点] [📊 补充数据] [💡 举例说明]
  - 写作设置（可折叠）：
    语气: [专业] [轻松] [犀利] [温情]（单选）
    长度: [简短300字] [中等600字] [详细1000字]（单选滑块）
    数据: [无数据] [适量] [丰富]（单选）
  - 风格参考: 默认 | 我的风格（下拉选择）
  - [🔄 换种写法] 按钮
```

#### AI生成内容后的用户操作

```
每次AI生成内容后，段落下方出现操作栏：

这个结果满意吗？
[👍 满意，保留]  [✏️ 手动修改]  [🔄 换种写法]

"换种写法"展开子选项：
  [更简洁] [更详细] [更专业] [更口语] [加点幽默]
  [增加数据支撑] [增加案例] [观点更犀利]
  或输入自定义指令: [__________] [执行]

手动修改时：
  - 点击"手动修改"后，内容从AI生成态变为编辑态(背景从浅蓝变为白色)
  - 自动保存标记"用户已修改"，AI重写该段时需用户确认是否覆盖
```

#### 版本历史

```
每个段落维护版本历史：
  - 上限5个版本
  - 展示方式：段落右上角有"版本历史(3)"下拉
  - 每个版本记录：版本号、生成方式(AI/手动)、时间戳、前30字预览
  - 点击版本 → 预览该版本内容 → 可[恢复此版本]
  - 超过5个版本 → 自动清理最早版本，弹出 Toast "早期版本已自动清理"
  - 用户手动修改后 → 自动保存为新版本
```

#### 状态矩阵

| 状态 | 触发条件 | UI表现 |
|------|---------|--------|
| **空状态** | 用户刚进入某章节，未生成内容 | 编辑区展示 placeholder "点击右侧[生成此章节]开始AI写作，或直接在此键入..." |
| **生成中** | 用户点击生成按钮 | 编辑区展示逐字流式输出(typing效果)，光标跟随；右侧AI面板对应按钮变为 loading；生成期间其他AI按钮disabled |
| **生成完成** | AI返回完整内容 | 内容浅蓝背景 + 底部展示操作栏(满意/修改/换写法)；字数统计更新 |
| **生成中断** | 流式输出中断(网络/服务异常) | 已输出的部分保留，末尾展示"⚠️ 生成中断"标签 + [继续生成] [丢弃重试] |
| **手动编辑中** | 用户点击修改或直接键入 | 内容变为白色背景，AI操作栏消失，改为显示"用户编辑中·已自动保存" |
| **重试超过3次** | 用户连续点击"换种写法"≥3次 | 弹出引导面板"换个思路试试？"(详见F3.5错误处理) |

#### 边界条件

| 场景 | 处理规则 |
|------|---------|
| 用户选中部分文字后点击"换种写法" | 仅重写选中部分，未选中部分保持不变 |
| 上一章节内容为空时点击下一章节 | 不阻止跳转，但大纲左侧该章节标记为⚠️"待补充" |
| AI生成内容与上一章节重复>60% | 生成完成后主动提示"该段落与前文相似度较高，建议修改或换种写法" |
| 用户在生成中切换到其他章节 | 不中断生成，生成结果自动保存到对应章节。Toast提示"内容已在后台生成完成" |
| 用户在生成中关闭浏览器 | 前端 `beforeunload` 事件弹出确认"AI正在生成内容，离开将丢失未保存的结果" |

#### 验收标准

```
AC1: Given 用户在大纲中选择某章节，When 点击"生成此章节"，Then 编辑区展示流式输出且光标实时跟随
AC2: Given AI完成段落生成，When 用户点击"满意保留"，Then 内容背景变为白色(确认态)，该章节在大纲左侧标记✓
AC3: Given 用户点击"换种写法→更简洁"，When AI返回新版本，Then 旧版本自动存入版本历史，新版本展示
AC4: Given 用户手动修改了AI内容，When 再次点击"AI生成"，Then 弹出确认"此段落你已手动修改过，AI生成将覆盖你的修改。[继续] [取消]"
AC5: Given 用户在同一段落重试3次"换种写法"，When 连续3次不满意，Then 弹出引导面板提供4个替代建议
AC6: Given 用户选中200字后点击"换种写法"，When AI返回重写结果，Then 只替换选中的200字，其余内容不变
```

---

### F4: 标题优化

#### 交互流程

```
[文章完成页] → 展示"恭喜完成初稿！"页面
  → 提供快捷操作入口：[🏷️ 优化标题] [📝 润色全文] [🔍 逻辑检查] [📊 SEO优化] [🔄 多平台改写]
  → 点击"优化标题"
    → AI基于文章全文生成10个标题
    → 按类型分组展示（数字型x2 / 反常识型x2 / How-to型x1 / 悬念型x2 / 情感型x2 / 对比型x1）
    → 每个标题卡片展示：
        - 标题文本（可点击进入编辑态）
        - 类型标签
        - 适用平台标签（公众号/知乎/头条/小红书/B站）
        - 预估点击率：⭐⭐⭐⭐⭐ (1-5星)
        - 推荐理由 tooltip
    → 用户可对每个标题：[✅ 设为标题] [📋 复制] [⭐ 收藏]
    → 选中标题后 → 顶部标题栏更新 → 可继续微调
    → 底部提供： [🔄 换一批] [📋 复制全部10个]
```

#### 标题编辑微调

```
点击标题 → 进入编辑态
  → 内联编辑框（inline input），标题可自由修改
  → 实时字数统计（公众号≤30字 绿色 / 31-35字 黄色 / >35字 红色）
  → 修改后失去焦点 → 自动保存
  → 右侧展示"原文对比"，可随时恢复原始AI版本
```

#### 状态矩阵

| 状态 | 触发条件 | UI表现 |
|------|---------|--------|
| **生成中** | 点击"优化标题" | 页面中央 loading spinner + "AI正在分析你的文章并生成标题..." |
| **生成完成** | AI返回标题列表 | 按类型分组的卡片列表，默认展开所有分组 |
| **生成失败** | API错误 | 提示"标题生成失败"，提供[重试]按钮 |
| **空分组** | 某类型未生成任何标题 | 该分组不展示 |
| **编辑中** | 用户点击某个标题 | 该标题卡片展开为输入框，展示字数统计和平台适配提示 |

#### 边界条件

| 场景 | 处理规则 |
|------|---------|
| 文章字数<200字 | 提示"文章内容较短，建议完成更多内容后再生成标题。是否仍要生成？" |
| 同时选择"设为标题"+文章已有标题 | 原标题自动存入"历史标题"列表(最多保留5个) |
| 用户对某个标题标记"收藏" | 该标题存入用户"收藏标题库"，后续跨文章可在收藏库中浏览复用 |
| 连续3次点击"换一批" | 第4次提示"已为你生成30个标题，可以在收藏库中回顾。继续生成？" |
| 生成的标题包含敏感词 | 该标题自动过滤不展示，计数时包含但标注"(1个标题因内容审核未展示)" |

#### 验收标准

```
AC1: Given 用户完成文章，When 点击"优化标题"，Then 10个标题按类型分组展示，每个标题卡片含预估点击率和适用平台
AC2: Given 用户选择某标题点击"设为标题"，When 原文章已有标题，Then 原标题存入历史标题列表
AC3: Given 公众号模板下标题超过30字，When 用户编辑时，Then 字数统计变为红色并提示"建议≤30字"
AC4: Given 用户点击某标题的"收藏"，When 切换到另一篇文章，Then 收藏库中仍可看到该标题模板
AC5: Given 用户连续4次点击"换一批"，When 第4次时，Then 弹出提示且在用户确认后才继续生成
AC6: Given AI生成的标题含敏感词，When 返回结果时，Then 该标题不展示且在底部显示过滤说明
```

---

### F5: 风格克隆

#### 功能概述

通过分析用户历史文章（≥5篇），提取写作风格特征（句式、词汇、修辞、结构、语气），建立个人风格模型。后续AI生成内容时参考该模型，使输出匹配用户个人风格。

#### 风格训练流程

```
[风格管理页] → 点击"创建我的风格模型"
  → Step 1: 上传历史文章
    - 拖拽或选择文件：支持 Markdown/PDF/Word/TXT
    - 最低要求：5篇，每篇≥500字，总计≥5000字
    - 文件列表展示 + 可删除
  → Step 2: 开始训练
    - 点击"开始分析" → 进度条展示（分析句式特征→提取词汇偏好→识别修辞习惯→建模段落结构→分析语气调性）
    - 训练时间约2-5分钟（取决于文章总量）
  → Step 3: 训练完成
    - 展示风格画像：
        📝 风格概要：数据驱动型的科技分析风格，句式偏好短促有力
        📏 平均句长: 28字 | 复杂度: 中 | 句式模板: 排比、反问
        📚 高频词: AI、模型、数据、趋势、能力、应用
        ✍️ 开头偏好: 数据引入(60%) / 设问型(30%) / 故事引入(10%)
        🎨 语气: 专业亲近、立场温和偏乐观
    - 用户可命名模型（如"我的技术文风格"）
    - 训练完成后在所有写作场景可选
  → Step 4: 持续优化
    - 每新增10篇文章 → 自动提示"是否用最新文章优化风格模型？"
    - 用户可手动触发重新训练
```

#### 风格应用

```
在F1新建文档/F3段落扩写中，用户选择风格模型后：
  - Prompt 注入风格画像参数
  - 生成内容时后端携带 style_profile_id
  - 输出内容风格匹配评估 → 如果匹配度<阈值，自动二次优化

F3 右侧AI面板：
  风格参考: [默认] [我的技术文风格] [我的小红书风格] (下拉选择，单选)
  切换风格后 → 已生成的AI内容不变(保持原风格) → 新生成的内容使用新风格
```

#### 状态矩阵

| 状态 | 触发条件 | UI表现 |
|------|---------|--------|
| **无风格模型** | 用户尚未训练风格 | 风格选择下拉展示"默认"，旁边有[+创建风格模型]引导链接 |
| **训练中** | 点击"开始分析" | 进度页展示5步分析进度，每步有预估耗时 |
| **训练完成** | 分析结束 | 风格画像页，所有维度有具体数值和描述 |
| **训练失败** | 文章数量不足/质量差/API错误 | 具体原因提示 + 解决建议 |
| **模型过期** | 超过30天未更新 | 提示"距上次更新已30天，你的写作风格可能有变化。建议用最近文章优化模型" |

#### 边界条件

| 场景 | 处理规则 |
|------|---------|
| 文章数量<5篇 | "开始分析"按钮 disabled，提示"请至少上传5篇文章（当前N篇）" |
| 单篇文章<500字 | 不计数，在文件列表中标注"字数不足(XX字)，需≥500字" |
| 文章语言混杂(中+英+代码) | 正常训练，但在风格画像中标注"检测到多语言内容，风格模型可能在某些场景下不够准确" |
| 用户有多个风格模型 | 每个模型独立管理，可编辑名称/删除/设为默认 |
| 风格模型被删除 | 使用该模型的历史文档不受影响，但新文档无法再选该模型 |

#### 验收标准

```
AC1: Given 用户上传8篇文章(每篇≥500字)，When 点击"开始分析"，Then 5步进度展示且全部完成后展示风格画像
AC2: Given 风格模型训练完成，When 用户新建文档选择该模型，Then AI生成内容在句式、词汇、修辞上与用户历史文章显著相似
AC3: Given 用户上传仅3篇文章，When 查看页面，Then "开始分析"按钮disabled且提示数量不足
AC4: Given 风格模型存在，When 用户在段落扩写中切换风格，Then 新生成内容使用新风格，已生成内容不变
AC5: Given 用户有2个风格模型，When 删除其中1个，Then 使用该模型的历史文档仍保持原风格标记但新写作不可选
```

---

### F6: 多平台改写

#### 功能概述

将已完成文章一键改写为不同平台的适配版本。核心逻辑：保留核心观点和数据，适配平台语气、格式、长度。

#### 交互流程

```
[文章完成页/工具栏] → 点击"多平台改写"
  → 选择目标平台：公众号 | 知乎 | 小红书 | 头条号 | B站脚本 | CSDN/掘金
  → 可多选（批量改写）
  → 点击"开始改写"
  → 对每个选中平台：
    - 展示改写进度条
    - 改写完成后在原文章下方新增一个 Tab：原文 | 知乎版 | 小红书版 | ...
  → 每个版本可独立编辑、独立导出
  → 支持"对比模式"：并排展示原文和目标版本，差异高亮
```

#### 平台改写规则

| 目标平台 | 长度调整 | 语气调整 | 格式调整 | 特殊处理 |
|----------|---------|---------|---------|---------|
| 知乎 | 保持或增加10% | 增加深度感、反常识 | 增加引用块、分割线、话题标签 | 开头增加"为什么值得讨论" |
| 小红书 | 缩减至40-50% | 增加亲和力、emoji | 每段≤3句、结尾加互动引导 | 自动生成3-5个#话题标签 |
| 头条号 | 缩减至60-70% | 增强观点、冲突感 | 缩短段落、增加CTA | 开头增加强钩子 |
| B站脚本 | 增加20-30% | 口语化、互动化 | 增加时间轴标注、情绪标记 | 增加画面提示和弹幕互动设计 |
| CSDN/掘金 | 保持 | 增加技术感 | 代码块保留、增加摘要 | 增加关键词标签 |

#### 状态矩阵

| 状态 | 触发条件 | UI表现 |
|------|---------|--------|
| **平台选择** | 进入改写面板 | 平台卡片列表，支持多选，每个卡片有平台图标+名称+改写预览摘要 |
| **改写中** | 点击"开始改写" | 每个选中平台独立展示进度条，已完成平台展示绿色勾 |
| **改写完成** | 所有平台改写完成 | 原文编辑器变为Tab布局，可切换查看各版本 |
| **改写失败** | 某个平台改写异常 | 该平台Tab标记红色感叹号 + 悬停展示错误原因 + [重试此平台] |

#### 边界条件

| 场景 | 处理规则 |
|------|---------|
| 原文<300字 | 提示"文章内容较短，改写效果可能不理想。建议完成更多内容后再改写" |
| 原文>10000字 | 自动分段改写(每段≤5000字)，完成后合并，提示"文章较长，已分段处理" |
| 多个目标平台改写结果高度相似(>70%) | 自动重新改写一次，仍相似则展示但标注"版本间差异较小" |
| 原作者删除了某平台的改写版本 | 该平台Tab移除，但保留在"最近删除"(24小时内可恢复) |

#### 验收标准

```
AC1: Given 用户完成一篇公众号文章，When 选择改写为小红书版本，Then 新版本段落≤3句、包含emoji、字数约原文40-50%
AC2: Given 用户选中3个平台批量改写，When 点击"开始改写"，Then 3个改写任务并行执行互不影响
AC3: Given 改写完成，When 用户在对比模式下查看，Then 原文和目标版并排展示且差异部分高亮
AC4: Given 改写后用户手动编辑了知乎版，When 再次触发改写，Then 提示"知乎版已被手动编辑，改写将覆盖你的修改。[继续] [取消]"
AC5: Given 原文不足300字，When 用户尝试改写，Then 弹窗提示但不阻止，用户确认后继续
```

---

## 3. 数据模型

### 3.1 Document（文档）

```json
{
  "id": "uuid",
  "title": "string, max 200",
  "content": "string (Markdown)",
  "platform": "enum: wechat | zhihu | xiaohongshu | toutiao | bilibili | free",
  "status": "enum: draft | in_progress | completed | published",
  "style_profile_id": "uuid | null",
  "current_outline_id": "uuid | null",
  "word_count": "integer",
  "ai_generated_ratio": "float, 0.0-1.0, AI生成内容占总字数的比例",
  "created_at": "ISO8601",
  "updated_at": "ISO8601",
  "published_at": "ISO8601 | null",
  "user_id": "uuid"
}
```

### 3.2 Outline（大纲）

```json
{
  "id": "uuid",
  "document_id": "uuid",
  "version": "integer, auto increment",
  "source": "enum: ai_generated | manual | ai_assisted",
  "sections": [
    {
      "id": "uuid",
      "level": "integer, 1-4",
      "title": "string",
      "key_points": ["string"],
      "word_ratio": "float, 0.0-1.0, 该章节预估字数占比",
      "parent_id": "uuid | null",
      "sort_order": "integer",
      "status": "enum: pending | in_progress | completed | skipped"
    }
  ],
  "created_at": "ISO8601"
}
```

### 3.3 StyleProfile（风格模型）

```json
{
  "id": "uuid",
  "user_id": "uuid",
  "name": "string, max 50, 用户自定义名称",
  "status": "enum: training | ready | expired | failed",
  "source_articles_count": "integer, 训练使用的文章数量",
  "profile": {
    "sentence": {
      "avg_length": "float, 平均句长(字)",
      "complexity_ratio": "float, 复合句比例",
      "patterns": ["string, 常用句式模板"]
    },
    "vocabulary": {
      "top_words": ["string, Top 20"],
      "jargon_density": "enum: low | medium | high",
      "colloquial_level": "enum: formal | neutral | colloquial"
    },
    "rhetoric": {
      "devices": ["string"],
      "quote_frequency": "enum: rare | occasional | frequent",
      "humor_style": "string"
    },
    "structure": {
      "avg_paragraph_length": "float",
      "opening_style": "string, 占比最高的开头方式",
      "closing_style": "string"
    },
    "tone": {
      "reader_distance": "enum: intimate | neutral | distant",
      "stance_strength": "enum: mild | moderate | sharp",
      "emotional_base": "string"
    }
  },
  "style_summary": "string, 一句话风格概括",
  "last_trained_at": "ISO8601",
  "expires_at": "ISO8601, 训练后30天，过期提醒但不禁用",
  "created_at": "ISO8601"
}
```

### 3.4 VersionHistory（版本历史）

```json
{
  "id": "uuid",
  "document_id": "uuid",
  "section_id": "uuid, 段落级别版本控制",
  "version_number": "integer",
  "content": "string",
  "source": "enum: ai_generated | manual_edit | ai_rewrite",
  "style_profile_id": "uuid | null",
  "ai_prompt_used": "string | null, 记录使用的Prompt模板名",
  "created_at": "ISO8601"
}
```

### 3.5 UserPreference（用户偏好）

```json
{
  "id": "uuid",
  "user_id": "uuid",
  "default_platform": "enum",
  "default_tone": "enum: professional | casual | sharp | warm",
  "default_length": "enum: short(300) | medium(600) | long(1000)",
  "default_data_density": "enum: none | moderate | rich",
  "default_style_profile_id": "uuid | null",
  "auto_save_interval": "integer, 秒, 默认30",
  "updated_at": "ISO8601"
}
```

---

## 4. 接口契约

### 4.1 REST API 总览

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/v1/documents` | 创建文档 | Bearer |
| GET | `/api/v1/documents/{id}` | 获取文档详情 | Bearer |
| PUT | `/api/v1/documents/{id}` | 更新文档内容 | Bearer |
| DELETE | `/api/v1/documents/{id}` | 删除文档(软删除) | Bearer |
| POST | `/api/v1/documents/{id}/outline` | 生成大纲 | Bearer |
| PUT | `/api/v1/documents/{id}/outline` | 更新大纲 | Bearer |
| POST | `/api/v1/documents/{id}/sections/{sid}/expand` | 扩写段落 | Bearer |
| POST | `/api/v1/documents/{id}/sections/{sid}/rewrite` | 重写段落 | Bearer |
| POST | `/api/v1/documents/{id}/titles` | 生成标题 | Bearer |
| POST | `/api/v1/documents/{id}/rewrite-platform` | 多平台改写 | Bearer |
| POST | `/api/v1/style-profiles` | 创建风格模型 | Bearer |
| GET | `/api/v1/style-profiles` | 获取风格模型列表 | Bearer |
| POST | `/api/v1/files/upload` | 上传文件 | Bearer |

### 4.2 关键接口定义

#### POST /api/v1/documents/{id}/sections/{sid}/expand

```
Request:
{
  "tone": "professional | casual | sharp | warm",
  "target_word_count": 600,
  "data_density": "none | moderate | rich",
  "style_profile_id": "uuid | null",
  "key_points": ["要点1", "要点2"],  // 可选，覆盖大纲中的默认要点
  "context_type": "full | partial"   // full=传递上文全部，partial=仅传递上段落摘要
}

Response 200 (流式 SSE):
event: chunk
data: {"token": "AI", "index": 0}

event: chunk
data: {"token": "行业的", "index": 1}

...

event: done
data: {
  "section_id": "uuid",
  "version_id": "uuid",
  "total_tokens": 342,
  "finish_reason": "stop",
  "style_match_score": 0.82
}

Response 400:
{
  "error": "invalid_params",
  "message": "target_word_count must be between 100 and 2000",
  "details": {"field": "target_word_count", "value": 50}
}

Response 402:
{
  "error": "quota_exceeded",
  "message": "月度AI生成额度已用完，请升级套餐",
  "details": {"current_usage": 50000, "limit": 50000, "reset_at": "2026-07-01T00:00:00Z"}
}

Response 429:
{
  "error": "rate_limited",
  "message": "请求过于频繁，请稍后重试",
  "details": {"retry_after": 30}
}

Response 500:
{
  "error": "ai_service_unavailable",
  "message": "AI服务暂时不可用，请稍后重试",
  "details": {"retry_after": 60}
}
```

#### POST /api/v1/style-profiles

```
Request:
{
  "name": "我的技术文风格",
  "article_ids": ["uuid1", "uuid2", ...],  // 或上传临时文件
  "uploaded_files": ["file_id1", "file_id2", ...]
}

Response 202:
{
  "profile_id": "uuid",
  "status": "training",
  "estimated_completion": "2026-06-02T15:05:00Z",
  "poll_url": "/api/v1/style-profiles/{profile_id}/status"
}

Response 400:
{
  "error": "insufficient_articles",
  "message": "需要至少5篇文章（每篇≥500字），当前有效文章数：3",
  "details": {"valid_count": 3, "required": 5}
}
```

### 4.3 全局错误码

| HTTP Status | Error Code | 说明 | 用户提示 |
|-------------|-----------|------|---------|
| 400 | `invalid_params` | 请求参数校验失败 | 展示具体字段错误 |
| 401 | `unauthorized` | Token过期或无效 | "登录已过期，请重新登录" |
| 402 | `quota_exceeded` | 额度用尽 | "本月AI额度已用完，升级套餐获取更多" |
| 403 | `forbidden` | 无权限访问该资源 | "你没有权限进行此操作" |
| 404 | `not_found` | 资源不存在 | "文档不存在或已被删除" |
| 413 | `file_too_large` | 上传文件过大 | "文件大小不能超过20MB" |
| 415 | `unsupported_format` | 文件格式不支持 | "不支持的文件格式，请上传PDF/Word/Markdown" |
| 429 | `rate_limited` | 请求频率超限 | "操作过于频繁，请{N}秒后重试" |
| 500 | `ai_service_unavailable` | AI服务异常 | "AI服务暂时不可用，请稍后重试" |
| 503 | `service_unavailable` | 服务降级 | "系统维护中，预计{N}分钟后恢复" |

---

## 5. 非功能需求

### 5.1 性能

| 指标 | 目标值 | 测量方法 |
|------|--------|---------|
| 页面首屏加载 (FCP) | < 1.5s | Lighthouse |
| 最大内容绘制 (LCP) | < 2.5s | Lighthouse |
| 大纲生成响应 | P95 < 15s | 服务端计时 |
| 段落扩写首token | P95 < 2s | SSE流首个chunk时间 |
| 段落扩写完成 | P95 < 20s (600字) | SSE流结束时间 |
| 标题生成完成 | P95 < 10s | 服务端计时 |
| 风格模型训练 | P95 < 5min | 服务端计时 |
| 文档自动保存 | 每30s触发，请求<200ms | 前端debounce计时 |
| API 可用性 | ≥ 99.5% (月度) | 健康检查+监控 |

### 5.2 安全

| 要求 | 实现方式 |
|------|---------|
| 认证 | JWT (Access Token 24h + Refresh Token 30d) |
| 授权 | 文档级别权限（所有者/编辑者/只读） |
| 文件上传安全 | MIME白名单校验 + 文件头魔数校验 + 服务端病毒扫描(ClamAV) |
| 内容安全 | 输入输出通过内容审核API过滤（涉政/涉黄/涉暴/涉恐） |
| XSS防护 | 前端输出转义 + CSP头 |
| SQL注入防护 | ORM参数化查询 |
| CSRF防护 | SameSite Cookie + CSRF Token |
| 数据传输 | TLS 1.3 + HSTS |
| 数据存储 | AES-256 静态加密 |
| 敏感信息 | API Key/密钥使用环境变量或密钥管理服务，不硬编码 |

### 5.3 可用性

| 要求 | 实现方式 |
|------|---------|
| 离线支持 | 编辑器核心功能离线可用(Service Worker + localStorage)，联网后自动同步 |
| 意外关闭恢复 | `beforeunload` 弹窗提醒 + localStorage 缓存草稿（30秒一次快照） |
| 浏览器兼容 | Chrome/Firefox/Edge/Safari 最近2个主版本 |
| 移动端适配 | 响应式布局，编辑区在移动端占用全屏（隐藏侧边栏），AI面板转为底部抽屉 |
| 多语言 | MVP仅支持中文，但UI文案与代码分离（i18n ready） |

---

## 6. 埋点需求

### 6.1 事件清单

| 事件名 | 触发时机 | 属性 |
|--------|---------|------|
| `document_create` | 用户创建新文档 | platform, template, has_style_profile, has_reference |
| `outline_generate` | 用户触发大纲生成 | document_id, generation_duration, outline_count |
| `outline_accept` | 用户确认使用某大纲方案 | outline_id, outline_type(递进/对比/解决), is_edited |
| `section_expand` | 用户触发段落扩写 | section_id, tone, target_length, data_density, style_profile_id |
| `section_rewrite` | 用户触发"换种写法" | section_id, rewrite_reason(too_short/too_long/wrong_tone/other), attempt_number |
| `section_accept` | 用户采纳AI生成段落 | section_id, is_edited_before_accept, version_number |
| `title_generate` | 用户触发标题生成 | document_id, title_count |
| `title_select` | 用户选定标题 | title_type(数字型/悬念型/...), title_index |
| `platform_rewrite` | 用户触发多平台改写 | source_platform, target_platforms, is_batch |
| `style_profile_train` | 用户创建/更新风格模型 | article_count, training_duration, article_source(upload/history) |
| `publish` | 用户发布/导出文档 | document_id, export_format, target_platform, ai_ratio |
| `feedback` | 用户对AI内容点赞/踩 | section_id, feedback_type(like/dislike), dislike_reason |

### 6.2 页面浏览埋点

| 页面 | 属性 |
|------|------|
| `/home` | - |
| `/create` | entry_source (home_btn/sidebar/template_card) |
| `/editor/{id}` | document_id, platform, source (new_create/draft/open) |
| `/style-profiles` | profile_count |
| `/settings` | - |

---

## 7. 发布计划

### Phase 1 - MVP (Week 1-4)

| 功能 | 优先级 | 备注 |
|------|--------|------|
| F1 文档创建与管理 | P0 | 基础CRUD |
| F2 大纲生成 | P0 | 3方案对比 |
| F3 段落扩写 | P0 | 流式输出+重写 |
| F4 标题优化 | P0 | 10标题+类型分组 |
| 基础编辑器 | P0 | Markdown编辑+预览 |
| 用户认证 | P0 | 邮箱注册+登录 |
| 基础埋点 | P0 | 核心事件 |

### Phase 2 - V1.0 (Week 5-8)

| 功能 | 优先级 | 备注 |
|------|--------|------|
| F5 风格克隆 | P1 | 训练+应用 |
| F6 多平台改写 | P1 | 5平台适配 |
| 版本历史 | P1 | 段落级5版本 |
| 导出/发布 | P1 | 多格式导出 |
| 支付/订阅 | P1 | Free/Pro/Enterprise |

### Phase 3 - V1.5 (Week 9-12)

| 功能 | 优先级 | 备注 |
|------|--------|------|
| F7 版本对比 | P2 | 双栏diff |
| F8 团队协作 | P2 | 共享文档+评论 |
| F9 SEO建议 | P2 | 关键词密度+优化建议 |
| 收藏标题库 | P2 | 跨文档复用 |
| 移动端适配 | P2 | 响应式+底部抽屉 |

---

## 8. 附录

### 8.1 术语表

| 术语 | 定义 |
|------|------|
| 流式输出(SSE) | Server-Sent Events，服务端逐token推送生成内容 |
| 风格模型 | 从用户历史文章中提取的写作风格特征集合 |
| 大纲方案 | AI生成的完整文章结构，包含章节层级和要点 |
| RRF融合 | Reciprocal Rank Fusion，多路检索结果融合算法 |
| LLM-as-Judge | 用大模型作为评估者给另一段内容打分 |

### 8.2 参考文档

- Google PAIR《People + AI Guidebook》
- OpenAI Chat Completions API / Streaming
- 本项目前期产品方案文档（01-06）
