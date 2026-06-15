import { useEffect, useState } from 'react';

export function useHeroRotation(itemCount: number) {
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    setHeroIndex(0);
  }, [itemCount]);

  useEffect(() => {
    if (itemCount <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((current) => (current + 1) % itemCount);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [itemCount]);

  function selectHero(index: number) {
    setHeroIndex(index);
  }

  return { heroIndex: Math.min(heroIndex, Math.max(itemCount - 1, 0)), selectHero };
}
