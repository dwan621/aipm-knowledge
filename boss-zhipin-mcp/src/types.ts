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
