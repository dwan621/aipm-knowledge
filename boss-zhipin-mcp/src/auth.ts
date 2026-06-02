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
