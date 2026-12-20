import { useEffect } from 'react';
import { followKeys } from '@/scene/followKeys';
import type { Tour } from '../tour';

/** What an element says when the arrows scroll it while it has the focus, rather than the pile. */
export const KEEPS_ARROWS = { 'data-keeps-arrows': true };

/** The arrows go from stop to stop, the same way as they scroll a page: down for what comes next. */
export function useKeys(tour: Tour) {
  useEffect(() => {
    const moves: Partial<Record<string, () => void>> = { ArrowDown: tour.goDown, ArrowUp: tour.goUp };
    return followKeys({
      isUsed: (key) => key in moves && !isKeptByTheFocus(),
      onPress: (key) => moves[key]?.(),
      onRelease: () => undefined,
    });
  }, [tour]);
}

function isKeptByTheFocus(): boolean {
  return Boolean(document.activeElement?.closest('[data-keeps-arrows]'));
}
