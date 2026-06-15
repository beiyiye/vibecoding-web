import type { Audience, HotItem, HotPayload, HotSource, SourceType } from '../types/hot.js';
import { TtlCache } from '../utils/cache.js';
import { BilibiliLiveSourceError, loadBilibiliLiveSource } from './bilibili-live-source.js';
import { ReviewedHotSourceError, loadReviewedHotData } from './reviewed-hot-source.js';

const cacheTtlSeconds = getCacheTtlSeconds();
const cache = new TtlCache<HotPayload>(cacheTtlSeconds * 1000);

const sourceTypes: SourceType[] = [
  'video',
  'article',
  'repo',
  'paper',
  'podcast',
  'social',
  'search_trend'
];

const audiences: Audience[] = ['AI 学习者', '独立开发者'];

export class HotDataError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 500,
    public readonly code = 'HOT_DATA_UNAVAILABLE'
  ) {
    super(message);
  }
}

interface LoadHotOptions {
  refresh?: boolean;
}

export function getCacheTtlSeconds(): number {
  const rawValue = process.env.CACHE_TTL_SECONDS;
  if (!rawValue) return 300;

  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed) || parsed <= 0) return 300;
  return Math.floor(parsed);
}

export async function loadHotPayload(options: LoadHotOptions = {}): Promise<HotPayload> {
  if (!options.refresh) {
    const cached = cache.getWithStatus();
    if (cached.status === 'hit' && cached.value) {
      console.log(`[cache] hot hit ttl=${cacheTtlSeconds}s`);
      return cached.value;
    }
    console.log(`[cache] hot ${cached.status} ttl=${cacheTtlSeconds}s`);
  } else {
    console.log('[cache] hot refresh bypass');
    cache.clear();
  }

  let parsed: unknown;
  try {
    parsed = await loadReviewedHotData();
  } catch (error) {
    if (!(error instanceof ReviewedHotSourceError)) throw error;
    throw new HotDataError('榜单数据暂时不可用，请稍后重试', 500);
  }

  const payload = await resolveLiveSources(normalizePayload(parsed), options);
  cache.set(payload);
  return payload;
}

export async function loadHotSource(sourceId: string, options: LoadHotOptions = {}): Promise<HotSource> {
  const payload = await loadHotPayload(options);
  const source = payload.sources.find((item) => item.id === sourceId);
  if (!source) {
    throw new HotDataError('未找到该来源', 404, 'HOT_SOURCE_NOT_FOUND');
  }
  if (source.error) {
    throw new HotDataError(source.message ?? '该来源数据暂时不可用', 503, 'HOT_SOURCE_UNAVAILABLE');
  }
  return source;
}

export function normalizePayload(raw: unknown): HotPayload {
  if (!isRecord(raw) || typeof raw.updatedAt !== 'string' || !Array.isArray(raw.sources)) {
    throw new HotDataError('榜单数据结构错误', 500);
  }

  const sources = raw.sources.map(normalizeSource);
  const hasValidSource = sources.some((source) => !source.error);
  if (!hasValidSource) {
    throw new HotDataError('暂无可展示来源', 503, 'HOT_DATA_EMPTY');
  }

  return {
    updatedAt: raw.updatedAt,
    sources
  };
}

async function resolveLiveSources(payload: HotPayload, options: LoadHotOptions): Promise<HotPayload> {
  const sources = [...payload.sources];
  const bilibiliIndex = sources.findIndex((source) => source.id === 'bilibili');
  if (bilibiliIndex === -1 || !isLiveBilibiliEnabled()) return payload;

  try {
    sources[bilibiliIndex] = await loadBilibiliLiveSource({ refresh: options.refresh });
    console.log('[source] bilibili live data loaded');
    return {
      ...payload,
      updatedAt: new Date().toISOString(),
      sources
    };
  } catch (error) {
    if (!(error instanceof BilibiliLiveSourceError)) throw error;
    console.log(`[source] bilibili live fallback: ${error.message}`);
    return payload;
  }
}

function isLiveBilibiliEnabled(): boolean {
  return process.env.BILIBILI_LIVE_SOURCE === '1' || process.env.BILIBILI_LIVE_SOURCE === 'true';
}

function normalizeSource(raw: unknown): HotSource {
  if (!isRecord(raw)) return invalidSource();

  const base = {
    id: typeof raw.id === 'string' ? raw.id : 'unknown',
    name: typeof raw.name === 'string' ? raw.name : '未知来源',
    type: isSourceType(raw.type) ? raw.type : 'video',
    description: typeof raw.description === 'string' ? raw.description : '',
    sourceUrl: typeof raw.sourceUrl === 'string' ? raw.sourceUrl : '#'
  };

  if (!Array.isArray(raw.items) || raw.items.length !== 10) {
    return invalidSource(base);
  }

  const items = raw.items.map((item) => validateItem(item));
  if (items.some((item) => item === null)) {
    return invalidSource(base);
  }

  return {
    ...base,
    items: items as HotItem[]
  };
}

function validateItem(raw: unknown): HotItem | null {
  if (!isRecord(raw) || !isRecord(raw.scoreBreakdown)) return null;
  const scoreBreakdown = raw.scoreBreakdown;
  const tags = Array.isArray(raw.tags) ? raw.tags : [];
  const itemAudiences = Array.isArray(raw.audiences) ? raw.audiences : [];

  const required =
    typeof raw.rank === 'number' &&
    raw.rank >= 1 &&
    raw.rank <= 10 &&
    typeof raw.title === 'string' &&
    typeof raw.url === 'string' &&
    isSourceType(raw.itemType) &&
    typeof raw.score === 'number' &&
    typeof raw.summary === 'string' &&
    tags.length >= 1 &&
    tags.length <= 3 &&
    tags.every((tag) => typeof tag === 'string') &&
    itemAudiences.length > 0 &&
    itemAudiences.every(isAudience) &&
    typeof scoreBreakdown.impact === 'number' &&
    typeof scoreBreakdown.discussion === 'number' &&
    typeof scoreBreakdown.timeliness === 'number' &&
    typeof scoreBreakdown.sourceAuthority === 'number' &&
    scoreBreakdown.impact + scoreBreakdown.discussion + scoreBreakdown.timeliness + scoreBreakdown.sourceAuthority === raw.score;

  if (!required) return null;
  if ('image' in raw && typeof raw.image !== 'string') return null;

  return raw as unknown as HotItem;
}

function invalidSource(base?: Omit<HotSource, 'items'>): HotSource {
  return {
    id: base?.id ?? 'unknown',
    name: base?.name ?? '未知来源',
    type: base?.type ?? 'video',
    description: base?.description ?? '',
    sourceUrl: base?.sourceUrl ?? '#',
    error: true,
    message: '该来源数据暂时不可用',
    items: []
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSourceType(value: unknown): value is SourceType {
  return typeof value === 'string' && sourceTypes.includes(value as SourceType);
}

function isAudience(value: unknown): value is Audience {
  return typeof value === 'string' && audiences.includes(value as Audience);
}
