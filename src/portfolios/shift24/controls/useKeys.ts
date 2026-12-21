import { useEffect } from 'react';
import { followKeys } from '@/scene/followKeys';
import type { Tour } from '../tour';

/** The arrows go from stop to stop, the same way as they scroll a page. Once the ticket is out, they scroll it. */
export function useKeys(tour: Tour) {
  useEffect(() => {
    const moves: Partial<Record<string, () => void>> = { ArrowDown: tour.goForward, ArrowUp: tour.goBack };
    return followKeys({
      isUsed: (key) => key in moves && !tour.isTicketOut.get(),
      onPress: (key) => moves[key]?.(),
      onRelease: () => undefined,
    });
  }, [tour]);
}
