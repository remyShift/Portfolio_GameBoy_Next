import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createTour } from '../tour';
import { useKeys } from './useKeys';

describe('the keys of the building', () => {
  it('go from door to door, the way a page scrolls', async () => {
    const user = userEvent.setup();
    const tour = createTour();
    renderHook(() => useKeys(tour));

    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');

    expect(tour.floor.get()).toBe('school-42');
  });

  it('leave the arrows to an open sheet, which they scroll', async () => {
    const user = userEvent.setup();
    const tour = createTour();
    tour.preferLessMotion(true);
    tour.ring('maximo');
    for (let frame = 0; frame < 3; frame += 1) tour.advance(1 / 60);
    tour.openSheet();
    renderHook(() => useKeys(tour));

    await user.keyboard('{ArrowDown}');
    expect(tour.reading.get()).toEqual({ floor: 'maximo', isSheetOpen: true });

    tour.closeSheet();
    await user.keyboard('{ArrowDown}');
    expect(tour.floor.get()).toBe('school-42');
  });

  it('do not move the character behind the open menu', async () => {
    const user = userEvent.setup();
    const tour = createTour();
    renderHook(() => useKeys(tour));
    tour.toggleMenu();

    await user.keyboard('{ArrowDown}');
    expect(tour.floor.get()).toBe('maximo');

    tour.foldMenu();
    await user.keyboard('{ArrowDown}');
    expect(tour.floor.get()).toBe('school-42');
  });
});
