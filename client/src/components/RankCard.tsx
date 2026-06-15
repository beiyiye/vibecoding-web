import { getFilledStars } from '../lib/stars';
import type { HotItem } from '../types/hot';

interface RankCardProps {
  item: HotItem;
}

export function RankCard({ item }: RankCardProps) {
  const filled = getFilledStars(item.score);

  return (
    <article className="rank-card">
      <div className="rank-row">
        <div className={`rank-num ${item.rank <= 3 ? 'top' : ''}`}>{String(item.rank).padStart(2, '0')}</div>
        <div className="rank-main">
          <div className="item-title-line">
            <a className="item-title" href={item.url} target="_blank" rel="noopener noreferrer">
              {item.title}
            </a>
            <span className="external" aria-hidden="true">
              ↗
            </span>
          </div>
          <div className="tags">
            {item.tags.map((tag) => (
              <span className="tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="score-wrap">
          <span className="rating-label">推荐</span>
          <span className="star-rating" aria-label={`推荐 ${filled} 星`}>
            {Array.from({ length: 5 }, (_, index) => (
              <span className={index < filled ? 'filled' : ''} key={index}>
                ★
              </span>
            ))}
          </span>
        </div>
      </div>
    </article>
  );
}
