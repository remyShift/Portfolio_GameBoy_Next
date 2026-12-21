import { useEffect } from 'react';
import { followKeys } from '@/scene/followKeys';
import type { Tour } from '../tour';

/** What an element says when the arrows scroll it while it has the focus, rather than the pile. */
export const KEEPS_ARROWS = { 'data-keeps-arrows': true };

/**
 * The arrows go from stop to stop, the same way as they scroll a page: down for what comes next. At the gauge, those to the
 * left and to the right go from step to step, as the finger does.
 */
export function useKeys(tour: Tour) {
  useEffect(() => {
    const moves: Partial<Record<string, () => void>> = { ArrowDown: tour.goDown, ArrowUp: tour.goUp };
    const steps: Partial<Record<string, () => void>> = {
      ArrowLeft: tour.gauge.goBack,
      ArrowRight: tour.gauge.goForward,
    };
    const moveFor = (key: string) => (tour.isMeasuring() ? (moves[key] ?? steps[key]) : moves[key]);
    return followKeys({
      isUsed: (key) => moveFor(key) !== undefined && !isKeptByTheFocus(),
      onPress: (key) => moveFor(key)?.(),
      onRelease: () => undefined,
    });
  }, [tour]);
}

function isKeptByTheFocus(): boolean {
  return Boolean(document.activeElement?.closest('[data-keeps-arrows]'));
}
