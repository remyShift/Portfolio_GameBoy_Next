import { useEffect } from 'react';
import { followKeys } from '@/scene/followKeys';
import type { Tour } from '../tour';

/** The arrows go from stop to stop, the same way as they scroll a page: down for what comes next. */
export function useKeys(tour: Tour) {
  useEffect(() => {
    const moves: Partial<Record<string, () => void>> = { ArrowDown: tour.goDown, ArrowUp: tour.goUp };
    return followKeys({
      isUsed: (key) => key in moves,
      onPress: (key) => moves[key]?.(),
      onRelease: () => undefined,
    });
  }, [tour]);
}
