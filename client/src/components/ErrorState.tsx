interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="state-page">
      <section className="state-panel state-panel--error" role="alert">
        <div className="state-kicker">数据暂不可用</div>
        <h1>榜单数据暂时不可用</h1>
        <p>{message}</p>
        <button className="action-btn state-retry retry-button" type="button" onClick={onRetry}>
          重试
        </button>
      </section>
    </div>
  );
}
