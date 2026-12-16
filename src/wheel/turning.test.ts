import { describe, expect, it } from 'vitest';
import { seatAt } from './seats';
import { SPIN_SECONDS } from './spin';
import { createTurning, ROLL_SECONDS } from './turning';

const SEATS = ['one', 'two', 'three', 'four', 'five'];

describe('the turning of the wheel', () => {
  it('starts with the first seat at the top, and keeps still until something turns it', () => {
    const turning = createTurning(SEATS);

    turning.advance(10);

    expect(turning.turned()).toBe(0);
  });

  it('follows the hand that holds it', () => {
    const turning = createTurning(SEATS);

    turning.turnBy(0.1);
    turning.turnBy(-0.3);

    expect(turning.turned()).toBeCloseTo(-0.2);
  });

  it.each([
    { way: 'clockwise', direction: 1 },
    { way: 'anticlockwise', direction: -1 },
  ] as const)('spins $way until the one that was drawn is at the top', ({ direction }) => {
    const turning = createTurning(SEATS);
    turning.turnBy(0.07);

    turning.spinTo('four', { direction, isThrown: true });
    turning.advance(SPIN_SECONDS / 2);
    expect(Math.sign(turning.turned())).toBe(direction);

    turning.advance(SPIN_SECONDS / 2);
    expect(seatAt(0, { seats: SEATS, turned: turning.turned() })).toBe('four');
  });

  it('rolls to a seat by the shortest way, and stays there', () => {
    const turning = createTurning(SEATS);

    turning.rollTo('two');
    turning.advance(ROLL_SECONDS / 2);
    expect(turning.turned()).toBeLessThan(0);
    expect(turning.turned()).toBeGreaterThan(-0.2);

    turning.advance(ROLL_SECONDS);
    expect(turning.turned()).toBeCloseTo(-0.2);
  });

  it('does not move when it rolls to the seat that is already at the top', () => {
    const turning = createTurning(SEATS);

    turning.rollTo('one');
    turning.advance(ROLL_SECONDS / 2);

    expect(turning.turned()).toBeCloseTo(0);
  });
});
