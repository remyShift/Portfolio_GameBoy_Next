import { describe, expect, it, vi } from 'vitest';
import { createObservable } from '@/scene/observable';
import type { Answer } from './doorbell';
import { createReading } from './reading';

function createVisitedReading() {
  const answer = createObservable<Answer | null>(null);
  return { answer, ...createReading(answer) };
}

describe('what there is to read at a door', () => {
  it('is nothing until the door has answered', () => {
    const { reading } = createVisitedReading();

    expect(reading.get()).toBeNull();
  });

  it.each([
    { floor: 'ada', isOpen: true },
    { floor: 'school-42', isOpen: false },
  ] as const)('starts with the hook of $floor once it has, and goes with its answer', (answered) => {
    const { answer, reading } = createVisitedReading();

    answer.set(answered);
    expect(reading.get()).toEqual({ floor: answered.floor, isSheetOpen: false });

    answer.set(null);
    expect(reading.get()).toBeNull();
  });

  it('goes on with the whole story on a sheet, until the visitor closes it', () => {
    const { answer, reading, openSheet, closeSheet } = createVisitedReading();
    answer.set({ floor: 'ada', isOpen: true });

    openSheet();
    expect(reading.get()).toEqual({ floor: 'ada', isSheetOpen: true });

    closeSheet();
    expect(reading.get()).toEqual({ floor: 'ada', isSheetOpen: false });
  });

  it('has no sheet where no door has answered', () => {
    const { reading, openSheet, closeSheet } = createVisitedReading();

    openSheet();
    closeSheet();
    expect(reading.get()).toBeNull();
  });

  it('never keeps the sheet of a door for the next one', () => {
    const { answer, reading, openSheet } = createVisitedReading();
    answer.set({ floor: 'ada', isOpen: true });
    openSheet();

    answer.set({ floor: 'kasten', isOpen: true });
    expect(reading.get()).toEqual({ floor: 'kasten', isSheetOpen: false });
  });

  it('tells nobody when nothing changes', () => {
    const { answer, reading, openSheet, closeSheet } = createVisitedReading();
    answer.set({ floor: 'ada', isOpen: true });
    const listener = vi.fn();
    reading.subscribe(listener);

    closeSheet();
    expect(listener).not.toHaveBeenCalled();

    openSheet();
    openSheet();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
