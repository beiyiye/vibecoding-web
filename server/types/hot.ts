export type SourceType =
  | 'video'
  | 'article'
  | 'repo'
  | 'paper'
  | 'podcast'
  | 'social'
  | 'search_trend';

export type Audience = 'AI 学习者' | '独立开发者';

export interface ScoreBreakdown {
  impact: number;
  discussion: number;
  timeliness: number;
  sourceAuthority: number;
}

export interface HotItem {
  rank: number;
  title: string;
  url: string;
  image?: string;
  itemType: SourceType;
  score: number;
  scoreLabel?: string;
  scoreBreakdown: ScoreBreakdown;
  tags: string[];
  audiences: Audience[];
  summary: string;
}

export interface HotSource {
  id: string;
  name: string;
  type: SourceType;
  description: string;
  sourceUrl: string;
  items: HotItem[];
  error?: boolean;
  message?: string;
}

export interface HotPayload {
  updatedAt: string;
  sources: HotSource[];
}
