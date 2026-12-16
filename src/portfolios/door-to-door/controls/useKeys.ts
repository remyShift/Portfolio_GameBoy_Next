import { useEffect } from 'react';
import { followArrows } from '@/scene/followArrows';
import { followKeys } from '@/scene/followKeys';
import type { Tour } from '../tour';

/** The arrows of the keyboard walk to the sides, and go from floor to floor. */
export function useKeys(tour: Tour) {
  useEffect(() => {
    const climbs: Partial<Record<string, () => void>> = { ArrowUp: tour.goUp, ArrowDown: tour.goDown };
    const stopFollowing = [
      followArrows({ canSteer: () => true, onSteer: tour.steer }),
      followKeys({
        isUsed: (key) => key in climbs,
        onPress: (key) => climbs[key]?.(),
        onRelease: () => undefined,
      }),
    ];
    return () => stopFollowing.forEach((stop) => stop());
  }, [tour]);
}
