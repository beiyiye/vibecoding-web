import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import { getPosterBackground } from '../lib/poster';
import type { HeroItem } from '../types/hot';

interface HeroProps {
  items: HeroItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export function Hero({ items, activeIndex, onSelect }: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [frontLayer, setFrontLayer] = useState(0);
  const activeItem = items[activeIndex];
  const activeBackground = activeItem ? getPosterBackground(activeItem, activeItem.source.id) : '';

  useEffect(() => {
    setFrontLayer((layer) => (layer === 0 ? 1 : 0));
  }, [activeBackground]);

  function handlePosterClick(index: number) {
    onSelect(index);
    const hero = heroRef.current;
    const activePoster = stripRef.current?.children[index] as HTMLElement | undefined;
    if (!hero || !activePoster) return;
    const rect = hero.getBoundingClientRect();
    const heroVisible = rect.bottom > 0 && rect.top < window.innerHeight;
    if (heroVisible) {
      activePoster.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  return (
    <section className="hero" id="top" ref={heroRef}>
      <div className="hero-bg-stack">
        <div
          className={`hero-bg-layer ${frontLayer === 0 ? 'is-visible is-front' : ''}`}
          style={{ '--banner-bg': activeBackground } as CSSProperties}
        />
        <div
          className={`hero-bg-layer ${frontLayer === 1 ? 'is-visible is-front' : ''}`}
          style={{ '--banner-bg': activeBackground } as CSSProperties}
        />
      </div>
      <div className="hero-inner">
        <a
          className="banner-content load-rise"
          href={activeItem?.url ?? '#rank'}
          target={activeItem?.url ? '_blank' : undefined}
          rel={activeItem?.url ? 'noreferrer' : undefined}
          aria-label={activeItem ? `打开 ${activeItem.title}` : '查看榜单'}
        >
          <h1 className="banner-title">{activeItem?.title ?? '今日热搜 · AI/科技学习版'}</h1>
          <p className="banner-summary">{activeItem?.summary ?? '暂无可展示内容，请检查榜单数据。'}</p>
        </a>
        <div className="poster-strip load-rise" ref={stripRef} aria-label="Hero 轮播条目">
          {items.length ? (
            items.map((item, index) => (
              <article
                className={`poster hover-float ${index === activeIndex ? 'active' : ''}`}
                key={`${item.source.id}-${item.rank}`}
                style={{ '--poster-bg': getPosterBackground(item, item.source.id) } as CSSProperties}
              >
                <button type="button" aria-label={`查看 ${item.title}`} onClick={() => handlePosterClick(index)} />
                <div className="poster-info">
                  <a className="poster-link" href={item.url} target="_blank" rel="noreferrer" aria-label={`打开 ${item.title}`}>
                    <span className="poster-title">{item.title}</span>
                  </a>
                </div>
              </article>
            ))
          ) : (
            <div className="poster-empty">暂无可轮播内容</div>
          )}
        </div>
      </div>
    </section>
  );
}
