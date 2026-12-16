import { describe, expect, it } from 'vitest';
import { SPIN_SECONDS, spinAt } from './spin';

const WINNER = { seat: 1, seatCount: 6 };

describe('the spin of the wheel', () => {
  it('starts with the first seat at the top', () => {
    expect(spinAt(0, { seat: 1, seatCount: 6 })).toBe(0);
  });

  it.each([
    { seat: 0, seatCount: 6 },
    { seat: 1, seatCount: 6 },
    { seat: 4, seatCount: 5 },
  ])('stops with seat $seat of $seatCount at the top', ({ seat, seatCount }) => {
    const turnedAnticlockwise = -spinAt(SPIN_SECONDS, { seat, seatCount });
    const seatAtTheTop = (turnedAnticlockwise * seatCount) % seatCount;

    expect((seatAtTheTop + seatCount) % seatCount).toBeCloseTo(seat);
  });

  it('stays where it stopped', () => {
    expect(spinAt(SPIN_SECONDS + 1, WINNER)).toBe(spinAt(SPIN_SECONDS, WINNER));
  });

  it('is launched at once, then only slows down until it stops', () => {
    const steps = distancesPerTenth();

    const fastest = steps.indexOf(Math.max(...steps));
    const afterTheLaunch = steps.slice(fastest);

    expect(fastest).toBeLessThan(3);
    expect(steps.every((step) => step > 0)).toBe(true);
    expect(afterTheLaunch).toEqual(afterTheLaunch.toSorted((one, other) => other - one));
  });

  it('is almost still at the end, for the visitor to see it stop', () => {
    const betweenTwoPegs = 1 / 24;

    expect(distancesPerTenth().at(-1)).toBeLessThan(betweenTwoPegs);
  });
});

/** How far it turns in each tenth of the spin. */
function distancesPerTenth(): number[] {
  const turned = Array.from({ length: 11 }, (_, tenth) => spinAt((tenth / 10) * SPIN_SECONDS, WINNER));
  return turned.slice(1).map((turns, tenth) => turns - (turned[tenth] ?? 0));
}
