import { describe, expect, it } from 'vitest';
import { approach } from './approach';

describe('approach', () => {
  it('gets closer to its target, without passing it', () => {
    const next = approach(0, 10, 0.016);

    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(10);
  });

  it('covers the same ground in one long frame as in two short ones', () => {
    expect(approach(0, 10, 0.1)).toBeCloseTo(approach(approach(0, 10, 0.05), 10, 0.05));
  });

  it('arrives for good, so that a scene can stop drawing', () => {
    let value = 10;
    for (let frame = 0; frame < 120; frame++) value = approach(value, 0, 1 / 60);

    expect(value).toBe(0);
  });

  it('is there at once when there is no time to wait for', () => {
    expect(approach(0, 10, Infinity)).toBe(10);
  });
});
