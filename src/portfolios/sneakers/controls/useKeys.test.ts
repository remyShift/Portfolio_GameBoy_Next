import { renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { scrollTo } from '../stops';
import { createTour } from '../tour';
import { KEEPS_ARROWS, useKeys } from './useKeys';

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

  it('leave the arrows to what keeps them, such as the story of an open box, which they scroll', async () => {
    const user = userEvent.setup();
    const tour = createScrolledTour();
    renderHook(() => useKeys(tour));
    const words = Object.assign(document.createElement('div'), { tabIndex: 0 });
    words.setAttribute(Object.keys(KEEPS_ARROWS)[0]!, '');
    document.body.append(words);
    words.focus();

    await user.keyboard('{ArrowDown}');

    expect(tour.stop.get()).toBe('top');
    words.remove();
  });

  it('go from step to step at the gauge, to the right for what comes next', async () => {
    const user = userEvent.setup();
    const tour = createScrolledTour();
    tour.followScroll(scrollTo('gauge'));
    renderHook(() => useKeys(tour));

    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowLeft}');

    expect(tour.gauge.step.get()).toBe('first-piscine');
  });

  it('leave the cursor of the gauge where it is from anywhere else', async () => {
    const user = userEvent.setup();
    const tour = createScrolledTour();
    tour.followScroll(scrollTo('empty-box'));
    renderHook(() => useKeys(tour));

    await user.keyboard('{ArrowRight}');

    expect(tour.gauge.step.get()).toBe('maximo');
  });
});
