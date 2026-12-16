import { describe, expect, it } from 'vitest';
import { FLOORS } from './looks';
import { PAGE_LENGTH, positionAt, scrollToDoorOf } from './pageScroll';

const SCROLLS = Array.from({ length: 2001 }, (_, step) => (step / 2000) * PAGE_LENGTH);

describe('the page that makes the character climb', () => {
  it('goes from the first door to the last one', () => {
    expect(positionAt(0)).toBe(0);
    expect(positionAt(PAGE_LENGTH)).toBe(FLOORS.length - 1);
  });

  it('stays at its ends when a phone bounces past them', () => {
    expect(positionAt(-0.4)).toBe(0);
    expect(positionAt(PAGE_LENGTH + 0.4)).toBe(FLOORS.length - 1);
  });

  it('climbs without a jump, and never goes back down', () => {
    const climbs = SCROLLS.map(positionAt).map((position, index, all) => position - (all[index - 1] ?? 0));

    expect(Math.min(...climbs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...climbs)).toBeLessThan(0.05);
  });

  it('stops at each door for long enough to land there without aiming', () => {
    for (const number of FLOORS.keys()) {
      const stop = SCROLLS.filter((scrolled) => positionAt(scrolled) === number);
      expect((stop.at(-1) ?? 0) - (stop[0] ?? 0)).toBeGreaterThan(0.15);
    }
  });

  it('tells where to scroll to reach a door, well within its stop', () => {
    for (const [number, floor] of FLOORS.entries()) {
      const there = scrollToDoorOf(floor);
      expect(there).toBeGreaterThanOrEqual(0);
      expect(there).toBeLessThanOrEqual(PAGE_LENGTH);
      expect(positionAt(there - 0.05)).toBe(number);
      expect(positionAt(there + 0.05)).toBe(number);
    }
  });
});
