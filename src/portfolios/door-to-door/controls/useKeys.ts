import { useEffect } from 'react';
import { followKeys } from '@/scene/followKeys';
import type { Tour } from '../tour';

/** The arrows go from door to door, the same way as they scroll a page: down for what comes next. */
export function useKeys(tour: Tour) {
  useEffect(() => {
    const climbs: Partial<Record<string, () => void>> = { ArrowDown: tour.goUp, ArrowUp: tour.goDown };
    return followKeys({
      // On an open sheet, the arrows scroll what is written there.
      isUsed: (key) => key in climbs && !tour.reading.get()?.isSheetOpen,
      onPress: (key) => climbs[key]?.(),
      onRelease: () => undefined,
    });
  }, [tour]);
}
