# BOSS直聘 MCP Server 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 创建一个基于 Playwright 浏览器自动化的 MCP Server，实现 BOSS 直聘的登录和批量 JD 搜索功能。

**Architecture:** TypeScript stdio MCP Server，使用 Playwright 模拟浏览器操作。登录时打开可见浏览器让用户扫码，保存 storageState 到本地；搜索时无头模式下复用登录状态抓取 JD 数据。

**Tech Stack:** TypeScript, @modelcontextprotocol/sdk, Playwright, Zod, Node.js 20+

---

### Task 1: 项目初始化

**Files:**
- Create: `boss-zhipin-mcp/package.json`
- Create: `boss-zhipin-mcp/tsconfig.json`

- [ ] **Step 1: 创建项目目录并初始化 package.json**

```bash
mkdir -p boss-zhipin-mcp/src
```

```json
{
  "name": "boss-zhipin-mcp-server",
  "version": "1.0.0",
  "description": "MCP server for BOSS Zhipin recruitment platform - login and JD search via browser automation",
  "type": "module",
  "main": "dist/index.js",
  "scripts": {
    "start": "node dist/index.js",
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "clean": "rm -rf dist"
  },
  "engines": {
    "node": ">=18"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.6.1",
    "playwright": "^1.47.0",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/node": "^22.10.0",
    "tsx": "^4.19.2",
    "typescript": "^5.7.2"
  }
}
```

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 3: 安装依赖**

```bash
cd boss-zhipin-mcp && npm install
```

- [ ] **Step 4: 安装 Playwright Chromium**

```bash
cd boss-zhipin-mcp && npx playwright install chromium
```

- [ ] **Step 5: 创建 README.md**

```markdown
# BOSS Zhipin MCP Server

MCP server for BOSS Zhipin recruitment platform. Supports login via QR code scan and batch JD search.

## Tools

- `boss_check_status` — Check login status
- `boss_login` — Open browser for QR code login (manual scan)
- `boss_search_jd` — Search job descriptions by keyword
- `boss_close` — Close browser and clean up resources

## Usage

Add to your MCP client configuration:

```json
{
  "mcpServers": {
    "boss-zhipin": {
      "command": "node",
      "args": ["path/to/boss-zhipin-mcp/dist/index.js"]
    }
  }
}
```

First call `boss_login`, scan the QR code in the opened browser window, then use `boss_search_jd`.

> **Disclaimer:** This tool is for personal learning and job search purposes only. Do not use for commercial data collection.
```

- [ ] **Step 6: Commit**

```bash
cd boss-zhipin-mcp && git add package.json tsconfig.json README.md && git commit -m "feat: init boss-zhipin-mcp project structure"
```

---

### Task 2: 类型定义

**Files:**
- Create: `boss-zhipin-mcp/src/types.ts`

- [ ] **Step 1: 编写类型定义**

```typescript
/** BOSS直聘职位详情 */
export interface JobDetail {
  title: string;
  company: string;
  salary: string;
  city: string;
  experience: string;
  education: string;
  job_desc: string;
  job_requirement: string;
  tags: string[];
  boss_name: string;
  url: string;
  pub_date: string;
}

/** 搜索返回结果 */
export interface SearchResult {
  keyword: string;
  total_results: number;
  results: JobDetail[];
}

/** 登录状态 */
export interface LoginStatus {
  logged_in: boolean;
  expires_at: string | null;
  message: string;
}

/** BOSS直聘域名 */
export const BOSS_BASE_URL = "https://www.zhipin.com";

/** 认证文件存储路径 */
export const AUTH_FILE_PATH = "auth.json";

/** 请求间随机延迟范围 (ms) */
export const MIN_DELAY_MS = 1000;
export const MAX_DELAY_MS = 3000;
```

- [ ] **Step 2: Commit**

```bash
cd boss-zhipin-mcp && git add src/types.ts && git commit -m "feat: add type definitions"
```

---

### Task 3: 认证模块

**Files:**
- Create: `boss-zhipin-mcp/src/auth.ts`

- [ ] **Step 1: 编写认证模块**

```typescript
import { promises as fs } from "fs";
import path from "path";
import type { BrowserContext } from "playwright";
import type { LoginStatus } from "./types.js";
import { AUTH_FILE_PATH } from "./types.js";

function getAuthFilePath(): string {
  const homeDir = process.env.HOME || process.env.USERPROFILE || ".";
  const mcpDir = path.join(homeDir, ".boss-mcp");
  return path.join(mcpDir, AUTH_FILE_PATH);
}

/** 确保 ~/.boss-mcp/ 目录存在 */
async function ensureAuthDir(): Promise<string> {
  const filePath = getAuthFilePath();
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  return filePath;
}

/** 检查登录状态：auth.json 是否存在且 Cookie 未过期 */
export async function checkLoginStatus(): Promise<LoginStatus> {
  const filePath = getAuthFilePath();
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const state = JSON.parse(raw);

    if (!state.cookies || state.cookies.length === 0) {
      return { logged_in: false, expires_at: null, message: "No cookies found. Run boss_login first." };
    }

    const now = Math.floor(Date.now() / 1000);
    const minExpiry = Math.min(
      ...state.cookies.map((c: { expires: number }) => c.expires)
    );

    if (minExpiry < now) {
      return {
        logged_in: false,
        expires_at: new Date(minExpiry * 1000).toISOString(),
        message: "Cookies expired. Re-run boss_login to refresh."
      };
    }

    return {
      logged_in: true,
      expires_at: new Date(minExpiry * 1000).toISOString(),
      message: "Logged in."
    };
  } catch {
    return { logged_in: false, expires_at: null, message: "No saved login state. Run boss_login first." };
  }
}

/** 从浏览器上下文保存 storageState 到本地文件 */
export async function saveLoginState(context: BrowserContext): Promise<void> {
  const filePath = await ensureAuthDir();
  const state = await context.storageState();
  await fs.writeFile(filePath, JSON.stringify(state, null, 2), "utf-8");
}

/** 加载本地 storageState */
export async function loadLoginState(): Promise<Record<string, unknown> | null> {
  const filePath = getAuthFilePath();
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
```

- [ ] **Step 2: Commit**

```bash
cd boss-zhipin-mcp && git add src/auth.ts && git commit -m "feat: add auth module for login state management"
```

---

### Task 4: 浏览器管理模块

**Files:**
- Create: `boss-zhipin-mcp/src/browser.ts`

- [ ] **Step 1: 编写浏览器管理模块**

```typescript
import { chromium, type Browser, type BrowserContext } from "playwright";

let browserInstance: Browser | null = null;
let contextInstance: BrowserContext | null = null;

/** 启动或获取已有浏览器实例 */
async function getBrowser(): Promise<Browser> {
  if (!browserInstance || !browserInstance.isConnected()) {
    browserInstance = await chromium.launch({
      headless: false,
    });
  }
  return browserInstance;
}

/** 启动浏览器并创建上下文（有头模式，用于登录） */
export async function createVisibleContext(): Promise<BrowserContext> {
  const browser = await getBrowser();
  contextInstance = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  });
  return contextInstance;
}

/** 启动浏览器并创建上下文（无头模式，用于搜索） */
export async function createHeadlessContext(storageState: Record<string, unknown>): Promise<BrowserContext> {
  const browser = await chromium.launch({
    headless: true,
  });
  browserInstance = browser;
  contextInstance = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    storageState,
  });
  return contextInstance;
}

/** 获取当前浏览器上下文 */
export function getContext(): BrowserContext | null {
  return contextInstance;
}

/** 关闭浏览器及其所有上下文 */
export async function closeBrowser(): Promise<void> {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
    contextInstance = null;
  }
}
```

- [ ] **Step 2: Commit**

```bash
cd boss-zhipin-mcp && git add src/browser.ts && git commit -m "feat: add browser lifecycle management module"
```

---

### Task 5: 搜索抓取模块

**Files:**
- Create: `boss-zhipin-mcp/src/search.ts`

- [ ] **Step 1: 编写搜索抓取逻辑**

```typescript
import type { BrowserContext, Page } from "playwright";
import type { JobDetail, SearchResult } from "./types.js";
import { BOSS_BASE_URL, MIN_DELAY_MS, MAX_DELAY_MS } from "./types.js";

function randomDelay(): Promise<void> {
  const ms = Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1)) + MIN_DELAY_MS;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** 登录：打开 BOSS 直聘首页，等待用户扫码完成 */
export async function performLogin(context: BrowserContext): Promise<boolean> {
  const page = await context.newPage();
  await page.goto(`${BOSS_BASE_URL}/web/geek/job`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2000);

  // BOSS直聘会自动弹出登录弹窗（含二维码）
  // 等待用户扫码后页面跳转到职位搜索页
  try {
    await page.waitForURL("**/web/geek/job**", { timeout: 120000 });
    await page.waitForTimeout(2000);
    return true;
  } catch {
    // 超时或登录失败
    return false;
  } finally {
    await page.close();
  }
}

/** 搜索职位并提取结构化 JD */
export async function searchJobs(
  context: BrowserContext,
  keyword: string,
  maxResults: number
): Promise<SearchResult> {
  const page = await context.newPage();
  const results: JobDetail[] = [];

  try {
    // 打开 BOSS 首页
    await page.goto(`${BOSS_BASE_URL}/web/geek/job`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1500);

    // 关闭可能弹出的遮罩
    const closeBtn = page.locator(".sider-close, .guide-close, .dialog-close").first();
    if (await closeBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await closeBtn.click();
      await page.waitForTimeout(500);
    }

    // 定位搜索框并输入关键词
    const searchInput = page.locator('input[name="query"], input.search-form-input, input[placeholder*="搜索"]').first();
    await searchInput.waitFor({ state: "visible", timeout: 10000 });
    await searchInput.fill(keyword);
    await page.waitForTimeout(500);

    // 点击搜索按钮或按回车
    const searchBtn = page.locator('button:has-text("搜索"), .search-btn, button.search-btn').first();
    if (await searchBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await searchBtn.click();
    } else {
      await searchInput.press("Enter");
    }
    await page.waitForTimeout(3000);

    // 收集职位列表中的卡片链接
    const jobCards = page.locator(".job-card-wrapper, .job-card, .job-primary");
    const cardCount = await jobCards.count();

    const limit = Math.min(maxResults, cardCount || 50);
    const urls: string[] = [];

    for (let i = 0; i < limit; i++) {
      const card = jobCards.nth(i);
      const linkEl = card.locator("a.job-name, a.job-title, a[ka*='job']").first();
      const href = await linkEl.getAttribute("href").catch(() => null);
      if (href) {
        urls.push(href.startsWith("http") ? href : `${BOSS_BASE_URL}${href}`);
      }
    }

    // 逐个打开详情页提取 JD
    for (let i = 0; i < urls.length; i++) {
      const detailPage = await context.newPage();
      try {
        await detailPage.goto(urls[i], { waitUntil: "domcontentloaded" });
        await detailPage.waitForTimeout(2000);

        const jobDetail = await extractJobDetail(detailPage, urls[i]);
        if (jobDetail) {
          results.push(jobDetail);
        }

        await randomDelay();
      } finally {
        await detailPage.close();
      }
    }
  } finally {
    await page.close();
  }

  return {
    keyword,
    total_results: results.length,
    results,
  };
}

/** 从职位详情页提取结构化信息 */
async function extractJobDetail(page: Page, url: string): Promise<JobDetail | null> {
  try {
    const title = await page.locator(".name h1, .job-name, .info-primary .name").first().textContent().catch(() => "");
    const salary = await page.locator(".salary, .job-salary, .salary-text").first().textContent().catch(() => "");

    // 公司名
    const company = await page.locator(".company-info .name, .company-name a, .company-name").first().textContent().catch(() => "");

    // 基础信息行（城市、经验、学历）
    const infoText = await page.locator(".job-banner, .info-primary .text, .job-info-primary").first().textContent().catch(() => "") || "";
    const cityMatch = infoText.match(/(北京|上海|广州|深圳|杭州|成都|武汉|南京|西安|重庆|苏州|天津|长沙|郑州|东莞|青岛|合肥|佛山|宁波|昆明|沈阳|济南|无锡|厦门|福州|温州|大连|长春|哈尔滨|石家庄|泉州|南昌|常州|南通|徐州|太原|贵阳|南宁|嘉兴|金华|珠海|惠州|中山|兰州|乌鲁木齐|呼和浩特|银川|拉萨|海口|烟台|扬州|绍兴|湖州|泰州|盐城|镇江|临沂|淄博|潍坊|威海|台州)/);
    const city = cityMatch ? cityMatch[1] : "";
    const expMatch = infoText.match(/(\d+-\d+年|经验不限|应届生|无经验|在校\/应届)/);
    const experience = expMatch ? expMatch[1] : "";
    const eduMatch = infoText.match(/(博士|硕士|本科|大专|学历不限|高中|中专|中技)/);
    const education = eduMatch ? eduMatch[1] : "";

    // 岗位描述和任职要求
    const jobSecDesc = await page.locator(".job-sec, .job-detail, .job-sec-text").first().textContent().catch(() => "");
    const fullDesc = await page.locator(".detail-content, .job-detail, .job-sec").allTextContents().catch(() => [""]);
    const descText = fullDesc.join("\n") || jobSecDesc || "";

    // 拆分岗位职责和任职要求
    const descSplit = descText.split(/任职要求|任职资格|岗位要求|职位要求|Qualifications|任职条件/);
    const jobDesc = (descSplit[0] || "").replace(/岗位职责|工作职责|工作内容|职位描述|Job Description|岗位描述/g, "").trim();
    const jobRequirement = (descSplit.length > 1 ? descSplit.slice(1).join(" ") : "").trim();

    // 标签
    const tagEls = await page.locator(".tag-container .tag, .job-tags .tag-item, .job-tag").allTextContents().catch(() => []);
    const tags = tagEls.filter(Boolean);

    // BOSS 名称
    const bossName = await page.locator(".boss-name, .name-box .name, .boss-info-name").first().textContent().catch(() => "");

    // 发布日期
    const pubDate = await page.locator(".job-pub-time, .job-banner-time, .publish-time").first().textContent().catch(() => "");

    return {
      title: (title || "").trim(),
      company: (company || "").trim(),
      salary: (salary || "").trim(),
      city: city.trim(),
      experience: experience.trim(),
      education: education.trim(),
      job_desc: jobDesc,
      job_requirement: jobRequirement,
      tags: tags.map((t: string) => t.trim()).filter(Boolean),
      boss_name: (bossName || "").trim(),
      url,
      pub_date: (pubDate || "").trim(),
    };
  } catch {
    return null;
  }
}
```

- [ ] **Step 2: Commit**

```bash
cd boss-zhipin-mcp && git add src/search.ts && git commit -m "feat: add search and JD extraction logic"
```

---

### Task 6: MCP Server 主入口

**Files:**
- Create: `boss-zhipin-mcp/src/index.ts`

- [ ] **Step 1: 编写 MCP Server 入口**

```typescript
#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { checkLoginStatus, saveLoginState, loadLoginState } from "./auth.js";
import { createVisibleContext, createHeadlessContext, closeBrowser } from "./browser.js";
import { performLogin, searchJobs } from "./search.js";

const server = new McpServer({
  name: "boss-zhipin-mcp-server",
  version: "1.0.0",
});

// --- Tool 1: boss_check_status ---
server.registerTool(
  "boss_check_status",
  {
    title: "Check BOSS Zhipin Login Status",
    description: "Check whether the current login session is valid. Returns login status and cookie expiry time.",
    inputSchema: z.object({}).strict(),
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async () => {
    const status = await checkLoginStatus();
    return {
      content: [{ type: "text", text: JSON.stringify(status, null, 2) }],
      structuredContent: status,
    };
  }
);

// --- Tool 2: boss_login ---
server.registerTool(
  "boss_login",
  {
    title: "Login to BOSS Zhipin",
    description: `Open a visible browser window for manual QR code login to BOSS Zhipin.
The browser window will show the BOSS Zhipin login page with a QR code.
Use your phone (with BOSS Zhipin app) to scan the QR code.
Once logged in successfully, the session state will be saved automatically.

After login succeeds, you can use boss_search_jd to search for job descriptions.`,
    inputSchema: z.object({
      headless: z.boolean()
        .default(false)
        .describe("Whether to run browser without GUI. Must be false for QR code login."),
    }).strict(),
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  },
  async ({ headless }) => {
    if (headless) {
      return {
        content: [{ type: "text", text: "Error: Login requires a visible browser. Set headless=false." }],
      };
    }

    try {
      const context = await createVisibleContext();
      const success = await performLogin(context);

      if (success) {
        await saveLoginState(context);
        return {
          content: [{ type: "text", text: "Login successful! Session saved. You can now use boss_search_jd." }],
          structuredContent: { success: true, message: "Login successful." },
        };
      } else {
        return {
          content: [{ type: "text", text: "Login failed or timed out. Please try boss_login again." }],
          structuredContent: { success: false, message: "Login timed out." },
        };
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      return {
        content: [{ type: "text", text: `Error during login: ${msg}` }],
      };
    }
  }
);

// --- Tool 3: boss_search_jd ---
server.registerTool(
  "boss_search_jd",
  {
    title: "Search BOSS Zhipin Job Descriptions",
    description: `Search for job positions on BOSS Zhipin by keyword and return structured JD data.

This tool:
1. Checks if login session is valid (call boss_login first if not)
2. Opens BOSS Zhipin in headless browser with saved credentials
3. Searches for the given keyword
4. Opens each job detail page and extracts structured information
5. Returns an array of job details with full JD text

Args:
  - keyword (string): Job search keyword, e.g. "AI产品经理", "前端开发"
  - max_results (number): Maximum number of JD results to return (default: 20, max: 50)

Returns:
  Structured data with full job detail including title, company, salary,
  city, experience, education, full job description and requirements, tags, boss name, URL, and publish date.`,
    inputSchema: z.object({
      keyword: z.string()
        .min(1, "Keyword is required")
        .max(100, "Keyword too long")
        .describe("Job search keyword"),
      max_results: z.number()
        .int()
        .min(1)
        .max(50)
        .default(20)
        .describe("Maximum number of results to return"),
    }).strict(),
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  },
  async ({ keyword, max_results }) => {
    const status = await checkLoginStatus();
    if (!status.logged_in) {
      return {
        content: [{
          type: "text",
          text: `Not logged in: ${status.message}\nPlease call boss_login first to authenticate.`,
        }],
      };
    }

    const storageState = await loadLoginState();
    if (!storageState) {
      return {
        content: [{ type: "text", text: "No saved login state found. Please call boss_login first." }],
      };
    }

    try {
      const context = await createHeadlessContext(storageState);
      const result = await searchJobs(context, keyword, max_results);
      await closeBrowser();

      const textContent = formatResultsAsMarkdown(result);

      return {
        content: [{ type: "text", text: textContent }],
        structuredContent: result,
      };
    } catch (error) {
      await closeBrowser();
      const msg = error instanceof Error ? error.message : String(error);
      return {
        content: [{ type: "text", text: `Search error: ${msg}\nTry re-login with boss_login.` }],
      };
    }
  }
);

/** 将搜索结果格式化为 Markdown */
function formatResultsAsMarkdown(result: { keyword: string; total_results: number; results: Array<{ title: string; company: string; salary: string; city: string; experience: string; education: string; job_desc: string; job_requirement: string; tags: string[]; boss_name: string; url: string; pub_date: string }> }): string {
  const lines: string[] = [
    `# BOSS Zhipin: "${result.keyword}" Search Results`,
    "",
    `Found ${result.total_results} positions`,
    "",
  ];

  for (let i = 0; i < result.results.length; i++) {
    const job = result.results[i];
    lines.push(`## ${i + 1}. ${job.title}`);
    lines.push(`- **Company:** ${job.company}`);
    lines.push(`- **Salary:** ${job.salary}`);
    lines.push(`- **City:** ${job.city}`);
    lines.push(`- **Experience:** ${job.experience}`);
    lines.push(`- **Education:** ${job.education}`);
    lines.push(`- **Tags:** ${job.tags.join(", ") || "N/A"}`);
    lines.push(`- **Boss:** ${job.boss_name}`);
    lines.push(`- **Published:** ${job.pub_date}`);
    lines.push(`- **URL:** ${job.url}`);
    lines.push("");
    lines.push(`### Job Description`);
    lines.push(job.job_desc || "N/A");
    lines.push("");
    lines.push(`### Requirements`);
    lines.push(job.job_requirement || "N/A");
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  return lines.join("\n");
}

// --- Tool 4: boss_close ---
server.registerTool(
  "boss_close",
  {
    title: "Close BOSS Zhipin Browser",
    description: "Close the Playwright browser instance and clean up resources.",
    inputSchema: z.object({}).strict(),
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async () => {
    await closeBrowser();
    return {
      content: [{ type: "text", text: "Browser closed. Resources cleaned up." }],
      structuredContent: { success: true },
    };
  }
);

// --- 启动 ---
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("BOSS Zhipin MCP server running via stdio");
}

main().catch((error) => {
  console.error("Server startup error:", error);
  process.exit(1);
});
```

- [ ] **Step 2: Commit**

```bash
cd boss-zhipin-mcp && git add src/index.ts && git commit -m "feat: add MCP server entry point with 4 tools"
```

---

### Task 7: 构建与验证

- [ ] **Step 1: 构建项目**

```bash
cd boss-zhipin-mcp && npm run build
```

Expected: No errors. `dist/` 目录下应有编译输出。

- [ ] **Step 2: 验证 dist 入口文件可执行**

```bash
node boss-zhipin-mcp/dist/index.js 2>&1 &
sleep 2 && kill %1 2>/dev/null
```

Expected: 不应有启动错误，stderr 应输出 "BOSS Zhipin MCP server running via stdio"

- [ ] **Step 3: 最终检查**

```bash
cd boss-zhipin-mcp && ls dist/
```

Expected: `index.js`, `types.js`, `auth.js`, `browser.js`, `search.js` 及对应的 `.d.ts` 和 `.map` 文件。

- [ ] **Step 4: Commit**

```bash
cd boss-zhipin-mcp && git add -A && git commit -m "chore: build output and final verification"
```
