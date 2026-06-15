export function LoadingState() {
  return (
    <div className="state-page state-page--loading">
      <section className="state-panel state-panel--loading" aria-live="polite" aria-busy="true">
        <div className="state-kicker">
          <span className="live-dot" />
          正在同步榜单
        </div>
        <div className="skeleton-title" />
        <div className="skeleton-line skeleton-line--wide" />
        <div className="skeleton-posters" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <span className="skeleton-poster" key={index} />
          ))}
        </div>
        <div className="skeleton-list" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <span className="skeleton-row" key={index} />
          ))}
        </div>
      </section>
    </div>
  );
}
