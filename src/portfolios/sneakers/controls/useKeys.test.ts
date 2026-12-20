import { renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createTour } from '../tour';
import { useKeys } from './useKeys';

/** A tour on a page that scrolls where it is asked to, at once. */
function createScrolledTour() {
  const tour = createTour();
  tour.onScrollRequest(tour.followScroll);
  return tour;
}

describe('the keys of the pile', () => {
  it('go from stop to stop, down the pile with the arrow down, the way a page scrolls', async () => {
    const user = userEvent.setup();
    const tour = createScrolledTour();
    renderHook(() => useKeys(tour));

    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');

    expect(tour.stop.get()).toBe('kasten');
  });

  it('leave the arrows to the browser with another key, for its shortcuts', async () => {
    const user = userEvent.setup();
    const tour = createScrolledTour();
    renderHook(() => useKeys(tour));

    await user.keyboard('{Meta>}{ArrowDown}{/Meta}');

    expect(tour.stop.get()).toBe('top');
  });
});
