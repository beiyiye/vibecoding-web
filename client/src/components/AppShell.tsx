import { RefreshCw, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useHeroRotation } from '../hooks/useHeroRotation';
import { useHotData } from '../hooks/useHotData';
import { useSelectedSources } from '../hooks/useSelectedSources';
import { formatUpdatedAtLabel } from '../lib/time';
import type { HeroItem } from '../types/hot';
import { BoardPicker } from './BoardPicker';
import { ErrorState } from './ErrorState';
import { FooterNotice } from './FooterNotice';
import { Hero } from './Hero';
import { LoadingState } from './LoadingState';
import { RankList } from './RankList';
import { SourceTabs } from './SourceTabs';

export function AppShell() {
  const { data, loading, refreshing, refreshedAt, error, retry } = useHotData();
  const sources = data?.sources ?? [];
  const { selectedSourceIds, selectedSources, toggleSource } = useSelectedSources(sources);
  const [activeSourceId, setActiveSourceId] = useState<string>('');
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (!selectedSources.length) return;
    if (!selectedSources.some((source) => source.id === activeSourceId)) {
      setActiveSourceId(selectedSources[0].id);
    }
  }, [activeSourceId, selectedSources]);

  const heroItems = useMemo<HeroItem[]>(
    () => selectedSources.flatMap((source) => source.items.slice(0, 3).map((item) => ({ ...item, source }))),
    [selectedSources]
  );
  const { heroIndex, selectHero } = useHeroRotation(heroItems.length);
  const activeSource = selectedSources.find((source) => source.id === activeSourceId) ?? selectedSources[0];
  const refreshStatus = refreshing
    ? '正在检查更新...'
    : refreshedAt
      ? `内容更新于 ${formatUpdatedAtLabel(data?.updatedAt ?? '')} · 刚刚检查`
      : `内容更新于 ${formatUpdatedAtLabel(data?.updatedAt ?? '')}`;

  if (loading) {
    return <LoadingState />;
  }

  if (error || !data) {
    return <ErrorState message={error ?? '榜单数据暂时不可用，请稍后重试'} onRetry={retry} />;
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="回到顶部">
          <span className="brand-mark">热</span>
          <span className="brand-text">今日热搜 · AI/科技学习版</span>
        </a>
        <div className="update-status">
          <span className="live-dot" />
          <span>{refreshStatus}</span>
        </div>
        <div className="top-actions">
          <button
            className={`action-btn icon-action ${refreshing ? 'is-refreshing' : ''}`}
            type="button"
            aria-label="刷新榜单"
            aria-busy={refreshing}
            disabled={refreshing}
            onClick={retry}
            title="刷新榜单"
          >
            <RefreshCw aria-hidden="true" size={18} />
          </button>
          <button
            className={`action-btn ${pickerOpen ? 'active' : ''}`}
            type="button"
            aria-expanded={pickerOpen}
            onClick={() => setPickerOpen((open) => !open)}
          >
            <SlidersHorizontal aria-hidden="true" size={18} />
            自定义看板
          </button>
          <BoardPicker
            open={pickerOpen}
            sources={sources}
            selectedSourceIds={selectedSourceIds}
            onToggle={toggleSource}
          />
        </div>
      </header>

      <Hero items={heroItems} activeIndex={heroIndex} onSelect={selectHero} />

      <main className="rank-section" id="rank">
        <div className="rank-toolbar">
          <div className="rank-heading">
            <p>单来源 Top 10</p>
            <h2>{activeSource ? `${activeSource.name}热点排行榜` : '暂无可用来源'}</h2>
            <span>
              {selectedSources.length} 个已选来源 · 当前来源 {activeSource?.items.length ?? 0} 条内容 · 每日人工审核更新
            </span>
          </div>
          <SourceTabs sources={selectedSources} activeSourceId={activeSource?.id ?? ''} onSelect={setActiveSourceId} />
        </div>
        <RankList source={activeSource} />
      </main>

      <FooterNotice />
    </div>
  );
}
