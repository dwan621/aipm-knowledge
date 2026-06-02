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
      structuredContent: status as unknown as Record<string, unknown>,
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
          structuredContent: { success: true, message: "Login successful." } as Record<string, unknown>,
        };
      } else {
        return {
          content: [{ type: "text", text: "Login failed or timed out. Please try boss_login again." }],
          structuredContent: { success: false, message: "Login timed out." } as Record<string, unknown>,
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
        structuredContent: result as unknown as Record<string, unknown>,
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
      structuredContent: { success: true } as Record<string, unknown>,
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
