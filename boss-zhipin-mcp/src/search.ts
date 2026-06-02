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
