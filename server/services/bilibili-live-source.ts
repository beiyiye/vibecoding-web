import https from 'node:https';
import type { HotItem, HotSource, ScoreBreakdown } from '../types/hot.js';
import { TtlCache } from '../utils/cache.js';

const bilibiliSearchUrl = 'https://api.bilibili.com/x/web-interface/search/type';
const bilibiliVideoBaseUrl = 'https://www.bilibili.com/video';
const searchKeywords = ['Cursor 教程', 'RAG 知识库', '大模型 应用 开发', 'Stable Diffusion 教程'];
const relevantKeywords = [
  'agent',
  'cursor',
  'rag',
  'stable diffusion',
  'ai agent',
  'ai 编程',
  'ai 工具',
  'ai 绘画',
  'comfyui',
  'deepseek',
  'langchain',
  'llm',
  'mcp',
  'prompt',
  'qwen',
  'transformer',
  '大模型',
  '工作流',
  '编程',
  '开发',
  '开源',
  '工具',
  '教程',
  '模型',
  '知识库',
  '智能体',
  '提示词',
  '人工智能'
];
const relevantCategories = ['计算机技术', '科学科普', '野生技能协会', '软件应用', '数码', '科技'];
const excludedKeywords = ['搞笑', '高考', '电影短片', '短片', '取代你们', '外网火了', '写作业', '摄影作品', '现实', 'iPhone'];
const liveSourceCache = new TtlCache<HotSource>(getLiveSourceCacheTtlSeconds() * 1000);

interface BilibiliLiveItem {
  bvid: string;
  title: string;
  typename?: string;
  tname?: string;
  tnamev2?: string;
  description?: string;
  desc?: string;
  author?: string;
  owner?: {
    name?: string;
  };
  tag?: string;
  play?: number;
  favorites?: number;
  like?: number;
  video_review?: number;
  review?: number;
}

interface BilibiliSearchResponse {
  code: number;
  message?: string;
  data?: {
    result?: unknown[];
  };
}

export class BilibiliLiveSourceError extends Error {
  constructor(message = 'B站真实热门数据暂时不可用') {
    super(message);
  }
}

interface LoadBilibiliLiveOptions {
  refresh?: boolean;
}

export async function loadBilibiliLiveSource(options: LoadBilibiliLiveOptions = {}): Promise<HotSource> {
  if (!options.refresh) {
    const cached = liveSourceCache.getWithStatus();
    if (cached.status === 'hit' && cached.value) {
      console.log('[cache] bilibili-live hit');
      return cached.value;
    }
    console.log(`[cache] bilibili-live ${cached.status}`);
  } else {
    console.log('[cache] bilibili-live refresh bypass');
    liveSourceCache.clear();
  }

  const itemsByBvid = new Map<string, BilibiliLiveItem>();

  for (const keyword of searchKeywords) {
    const results = await fetchBilibiliSearch(keyword);
    for (const result of results) {
      if (!isBilibiliLiveItem(result)) continue;
      const bvid = getBvid(result);
      if (!bvid || itemsByBvid.has(bvid) || !isRelevantBilibiliItem(result)) continue;
      itemsByBvid.set(bvid, result);
    }
  }

  const source = mapBilibiliLiveItems(sortBilibiliItemsByHotScore([...itemsByBvid.values()]));
  liveSourceCache.set(source);
  return source;
}

function getLiveSourceCacheTtlSeconds(): number {
  const rawValue = process.env.CACHE_TTL_SECONDS;
  if (!rawValue) return 300;
  const parsed = Number(rawValue);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 300;
}

async function fetchBilibiliSearch(keyword: string): Promise<unknown[]> {
  const url = new URL(bilibiliSearchUrl);
  url.searchParams.set('search_type', 'video');
  url.searchParams.set('keyword', keyword);
  url.searchParams.set('order', 'click');
  url.searchParams.set('page', '1');
  url.searchParams.set('page_size', '10');

  const payload = await requestBilibiliJson<BilibiliSearchResponse>(url, keyword);
  if (payload.code !== 0 || !Array.isArray(payload.data?.result)) {
    throw new BilibiliLiveSourceError(payload.message ?? `B站搜索 ${keyword} 数据结构异常`);
  }

  return payload.data.result;
}

function requestBilibiliJson<T>(url: URL, keyword: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const request = https.request(
      url,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
          Referer: `https://search.bilibili.com/all?keyword=${encodeURIComponent(keyword)}`,
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
        },
        timeout: 8000
      },
      (response) => {
        let body = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => {
          body += chunk;
        });
        response.on('end', () => {
          if (!response.statusCode || response.statusCode < 200 || response.statusCode >= 300) {
            reject(new BilibiliLiveSourceError(`B站接口返回 ${response.statusCode ?? 'unknown'}`));
            return;
          }

          try {
            resolve(JSON.parse(body) as T);
          } catch {
            reject(new BilibiliLiveSourceError('B站接口返回非 JSON 数据'));
          }
        });
      }
    );

    request.on('timeout', () => {
      request.destroy(new BilibiliLiveSourceError('B站接口请求超时'));
    });
    request.on('error', reject);
    request.end();
  });
}

export function mapBilibiliLiveItems(rawItems: unknown[]): HotSource {
  const items = rawItems.map(toBilibiliItem).filter((item): item is HotItem => item !== null).slice(0, 10);
  if (items.length !== 10) {
    throw new BilibiliLiveSourceError('B站 AI/科技相关真实数据不足 10 条');
  }

  return {
    id: 'bilibili',
    name: 'B站',
    type: 'video',
    description: 'B站 AI/科技相关真实视频，由后端获取公开 JSON 数据并转换为项目统一字段。',
    sourceUrl: 'https://search.bilibili.com/all?keyword=AI%20%E7%A7%91%E6%8A%80',
    items
  };
}

export function getBilibiliHotScore(raw: BilibiliLiveItem): number {
  return (
    getMetric(raw.play) +
    getMetric(raw.like) * 2 +
    getMetric(raw.favorites) * 2 +
    getMetric(raw.video_review) * 3 +
    getMetric(raw.review) * 2
  );
}

export function sortBilibiliItemsByHotScore(items: BilibiliLiveItem[]): BilibiliLiveItem[] {
  return items.sort((left, right) => getBilibiliHotScore(right) - getBilibiliHotScore(left));
}

function getMetric(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function toBilibiliItem(raw: unknown, index: number): HotItem | null {
  if (!isBilibiliLiveItem(raw)) return null;

  const rank = index + 1;
  const title = cleanText(raw.title);
  const category = cleanText(raw.typename ?? raw.tnamev2 ?? raw.tname ?? '视频');
  const ownerName = cleanText(raw.author ?? raw.owner?.name ?? '未知 UP 主');
  const summaryText = cleanText(raw.description ?? raw.desc ?? '');
  const scoreBreakdown = getScoreBreakdown(rank);
  const topicalTags = parseTags(raw.tag).slice(0, 1);

  return {
    rank,
    title,
    url: `${bilibiliVideoBaseUrl}/${raw.bvid}`,
    itemType: 'video',
    score: sumScore(scoreBreakdown),
    scoreBreakdown,
    tags: [category, ...topicalTags].slice(0, 3),
    audiences: ['AI 学习者', '独立开发者'],
    summary: summaryText && summaryText !== '-' ? summaryText : `UP主 ${ownerName} 发布的 B站 AI/科技相关视频，当前分区为 ${category}。`
  };
}

function getScoreBreakdown(rank: number): ScoreBreakdown {
  const rankBonus = Math.max(0, 10 - rank);
  return {
    impact: 24 + Math.min(6, rankBonus),
    discussion: 20 + Math.min(8, rankBonus),
    timeliness: 16,
    sourceAuthority: 18
  };
}

function sumScore(scoreBreakdown: ScoreBreakdown): number {
  return scoreBreakdown.impact + scoreBreakdown.discussion + scoreBreakdown.timeliness + scoreBreakdown.sourceAuthority;
}

function cleanText(value: string): string {
  return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function parseTags(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((tag) => cleanText(tag))
    .filter(Boolean);
}

function getBvid(value: unknown): string | null {
  if (typeof value !== 'object' || value === null) return null;
  const item = value as Record<string, unknown>;
  return typeof item.bvid === 'string' ? item.bvid : null;
}

function isRelevantBilibiliItem(value: unknown): boolean {
  if (!isBilibiliLiveItem(value)) return false;
  const text = [value.title, value.desc, value.description, value.typename, value.tname, value.tnamev2, value.tag].filter(Boolean).join(' ').toLowerCase();
  if (excludedKeywords.some((keyword) => text.includes(keyword.toLowerCase()))) return false;
  return relevantCategories.some((category) => text.includes(category.toLowerCase())) || relevantKeywords.some((keyword) => text.includes(keyword));
}

function isBilibiliLiveItem(value: unknown): value is BilibiliLiveItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.bvid === 'string' && typeof item.title === 'string';
}
