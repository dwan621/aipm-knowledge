# BOSS直聘 MCP Server 设计规格

**日期:** 2026-06-02
**状态:** 已确认
**类型:** MCP Server 开发

---

## 概述

创建一个 MCP Server，通过 Playwright 浏览器自动化实现 BOSS直聘的登录和批量 JD 搜索功能。后续可扩展支持智联招聘、牛客等平台。

---

## 工具设计 (4 tools)

### 1. `boss_check_status`
- **功能:** 检查当前登录状态
- **参数:** 无
- **返回:** `{ logged_in: boolean, expires_at: string | null }`
- **只读:** 是

### 2. `boss_login`
- **功能:** 打开浏览器窗口供用户手动扫码登录，登录成功后将 storageState 持久化到本地
- **参数:** `headless: boolean` (默认 false，登录需要可见浏览器)
- **返回:** `{ success: boolean, message: string }`
- **只读:** 否（写入本地 auth 文件）

### 3. `boss_search_jd`
- **功能:** 按关键词搜索职位，返回结构化 JD 数据
- **参数:**
  - `keyword: string` — 岗位关键词，如"AI产品经理"
  - `max_results: number` — 最大返回数，默认 20，最大 50
- **返回:** `{ keyword, total_results, results: JobDetail[] }`（结构见下方）
- **只读:** 是

### 4. `boss_close`
- **功能:** 关闭浏览器实例，清理资源
- **参数:** 无
- **返回:** `{ success: boolean }`
- **只读:** 否

---

## 数据结构

```typescript
interface JobDetail {
  title: string;           // "AI产品经理"
  company: string;         // "XX科技有限公司"
  salary: string;          // "25-40K·16薪"
  city: string;            // "北京"
  experience: string;      // "3-5年"
  education: string;       // "本科"
  job_desc: string;        // 岗位职责全文
  job_requirement: string; // 任职要求全文
  tags: string[];          // ["AI", "大模型", "B端"]
  boss_name: string;       // "张XX·HRD"
  url: string;             // 职位详情页 URL
  pub_date: string;        // "2026-06-01"
}
```

输出同时提供 `structuredContent` (JSON) 和 Markdown 文本格式，确保不同客户端都能良好解析。

---

## 数据流

```
boss_login:
  启动 Chromium (有头) → 打开 bosszhipin.com 登录页
  → 用户手机扫码 → 检测登录成功
  → 保存 storageState → ~/.boss-mcp/auth.json
  → 关闭浏览器

boss_search_jd(keyword, max_results):
  检查 auth.json 是否存在且有效
  → 若无效: 返回错误，提示调用 boss_login
  → 启动 Chromium (无头)，加载 storageState
  → 打开搜索页 → 输入关键词 → 搜索
  → 等待结果列表 → 滚动翻页直到 max_results
  → 逐个打开详情页 → 提取 JD 字段
  → 组装 JSON → 关闭浏览器 → 返回结果
```

---

## 技术栈

| 层 | 选择 |
|---|---|
| 语言 | TypeScript |
| 运行时 | Node.js 20+ |
| SDK | @modelcontextprotocol/sdk |
| 传输 | stdio |
| 浏览器自动化 | Playwright + Chromium |
| 登录持久化 | Playwright storageState API |
| 页面等待策略 | networkidle + 选择器可见性等待 |

---

## 项目结构

```
boss-zhipin-mcp/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts          # MCP Server 入口，注册工具
│   ├── auth.ts           # 登录状态管理（检查、保存、加载 storageState）
│   ├── browser.ts        # Playwright 浏览器实例管理
│   ├── search.ts         # 搜索 + JD 抓取逻辑
│   └── types.ts          # TypeScript 类型定义
└── README.md
```

---

## 安全与注意事项

- **验证码处理:** 登录时仅展示浏览器窗口供用户手动扫码，不尝试绕过验证码
- **反爬策略:** 请求间隔 1-3 秒随机延迟，避免触发风控
- **资源管理:** 每次操作结束后关闭浏览器，不保持长连接
- **数据存储:** 仅存储登录状态到本地 `~/.boss-mcp/auth.json`，不存储搜索结果
- **合规声明:** 此工具仅供个人学习和求职使用，请勿用于商业数据采集
