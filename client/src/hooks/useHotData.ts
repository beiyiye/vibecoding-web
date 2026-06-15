import { useCallback, useEffect, useRef, useState } from 'react';
import { loadHotData } from '../api/hot';
import type { HotPayload } from '../types/hot';

export function useHotData() {
  const [data, setData] = useState<HotPayload | null>(null);
  const dataRef = useRef<HotPayload | null>(null);
  const refreshedTimerRef = useRef<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback((options: { refresh?: boolean } = {}) => {
    let active = true;
    const hasData = Boolean(dataRef.current);
    const startedAt = Date.now();
    setLoading((current) => (hasData ? current : true));
    setRefreshing(Boolean(hasData && options.refresh));
    setError(null);

    loadHotData({ refresh: options.refresh })
      .then((payload) => {
        if (!active) return;
        dataRef.current = payload;
        setData(payload);
        if (hasData && options.refresh) {
          setRefreshedAt(Date.now());
          if (refreshedTimerRef.current) {
            window.clearTimeout(refreshedTimerRef.current);
          }
          refreshedTimerRef.current = window.setTimeout(() => setRefreshedAt(null), 2200);
        }
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError('榜单数据暂时不可用，请稍后重试');
      })
      .finally(() => {
        if (!active) return;
        const finish = () => {
          if (!active) return;
          setLoading(false);
          setRefreshing(false);
        };
        const remainingFeedbackMs = hasData && options.refresh ? Math.max(0, 500 - (Date.now() - startedAt)) : 0;
        if (remainingFeedbackMs > 0) {
          window.setTimeout(finish, remainingFeedbackMs);
        } else {
          finish();
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const cleanup = fetchData();
    return () => {
      cleanup?.();
      if (refreshedTimerRef.current) {
        window.clearTimeout(refreshedTimerRef.current);
      }
    };
  }, [fetchData]);

  const refresh = useCallback(() => fetchData({ refresh: true }), [fetchData]);

  return { data, loading, refreshing, refreshedAt, error, retry: refresh };
}
