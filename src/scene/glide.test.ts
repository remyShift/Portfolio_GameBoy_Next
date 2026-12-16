import { describe, expect, it } from 'vitest';
import { glideAfter } from './glide';

const THROWN = { position: 1, speed: 6 };

describe('something thrown that glides', () => {
  it('goes on, slower and slower, then stops', () => {
    const soon = glideAfter(THROWN, Infinity, 0.2);
    const later = glideAfter(soon, Infinity, 0.2);

    expect(soon.position).toBeGreaterThan(THROWN.position);
    expect(later.position - soon.position).toBeLessThan(soon.position - THROWN.position);
    expect(glideAfter(later, Infinity, 5).speed).toBe(0);
  });

  it.each([1, -1])('brakes in time to stop at its limit, on either side', (side) => {
    const thrown = { position: 0.5 * side, speed: 6 * side };
    const onItsWay = glideAfter(thrown, 0.8, 0.02);
    const arrived = glideAfter(thrown, 0.8, 5);

    expect(Math.abs(onItsWay.position)).toBeGreaterThan(0.5);
    expect(Math.abs(onItsWay.speed)).toBeLessThan(6);
    expect(arrived.position).toBeCloseTo(0.8 * side);
    expect(arrived.speed).toBe(0);
  });

  it('stays at its limit, and leaves it when thrown the other way', () => {
    expect(glideAfter({ position: 0.8, speed: 3 }, 0.8, 1)).toEqual({ position: 0.8, speed: 0 });
    expect(glideAfter({ position: 0.8, speed: -0.5 }, 0.8, 1).position).toBeLessThan(0.7);
  });

  it('stays where it is when it does not move', () => {
    expect(glideAfter({ position: 0.8, speed: 0 }, 0.8, 1)).toEqual({ position: 0.8, speed: 0 });
  });
});
