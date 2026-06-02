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
export async function createHeadlessContext(storageState: unknown): Promise<BrowserContext> {
  const browser = await chromium.launch({
    headless: true,
  });
  browserInstance = browser;
  contextInstance = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    storageState: storageState as any,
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
