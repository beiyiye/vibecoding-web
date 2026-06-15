import { useEffect, useMemo, useState } from 'react';
import type { HotSource } from '../types/hot';

const STORAGE_KEY = 'ai-hot-board-selected-sources-v2';

export function useSelectedSources(sources: HotSource[]) {
  const defaultIds = useMemo(() => sources.map((source) => source.id), [sources]);
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>([]);

  useEffect(() => {
    if (!defaultIds.length) return;
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      const validSaved = Array.isArray(saved) ? saved.filter((id) => defaultIds.includes(id)) : [];
      setSelectedSourceIds(validSaved.length ? validSaved : defaultIds);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      setSelectedSourceIds(defaultIds);
    }
  }, [defaultIds]);

  function toggleSource(sourceId: string) {
    setSelectedSourceIds((current) => {
      const next = current.includes(sourceId) ? current.filter((id) => id !== sourceId) : [...current, sourceId];
      const safeNext = next.length ? next : current;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safeNext));
      return safeNext;
    });
  }

  const selectedSources = sources.filter((source) => selectedSourceIds.includes(source.id));

  return { selectedSourceIds, selectedSources, toggleSource };
}
