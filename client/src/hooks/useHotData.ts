import { useCallback, useEffect, useState } from 'react';
import { loadHotData } from '../api/hot';
import type { HotPayload } from '../types/hot';

export function useHotData() {
  const [data, setData] = useState<HotPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(() => {
    let active = true;
    setLoading(true);
    setError(null);

    loadHotData()
      .then((payload) => {
        if (!active) return;
        setData(payload);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError('榜单数据暂时不可用，请稍后重试');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => fetchData(), [fetchData]);

  return { data, loading, error, retry: fetchData };
}
