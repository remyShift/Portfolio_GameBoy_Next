import { useEffect, useState } from 'react';

export const FADE_MILLISECONDS = 200;

/** Whether what covered the page has had the time to fade, once it is over. */
export function useFade({ isOver }: { isOver: boolean }): { isGone: boolean } {
  const [isGone, setIsGone] = useState(false);

  useEffect(() => {
    if (!isOver) return;
    const timer = setTimeout(() => setIsGone(true), FADE_MILLISECONDS);
    return () => clearTimeout(timer);
  }, [isOver]);

  return { isGone };
}
