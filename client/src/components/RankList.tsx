import type { HotSource } from '../types/hot';
import { RankCard } from './RankCard';

interface RankListProps {
  source?: HotSource;
}

export function RankList({ source }: RankListProps) {
  if (!source) {
    return <div className="empty show">暂无可用来源。</div>;
  }

  if (source.error) {
    return <div className="empty show">{source.message ?? '该来源数据暂时不可用，请先查看其他来源。'}</div>;
  }

  if (source.items.length === 0) {
    return <div className="empty show">该来源暂无可展示内容，请先查看其他来源。</div>;
  }

  return (
    <div className="rank-list">
      {source.items.slice(0, 10).map((item) => (
        <RankCard item={item} key={item.rank} />
      ))}
    </div>
  );
}
