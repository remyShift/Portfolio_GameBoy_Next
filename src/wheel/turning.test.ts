import { describe, expect, it } from 'vitest';
import { seatAt } from './seats';
import { ARRIVAL, createTurning, ROLL_SECONDS } from './turning';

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
    { way: 'clockwise', turns: 2 },
    { way: 'anticlockwise', turns: -2 },
  ])('spins $way until the one that was drawn is at the top', ({ turns }) => {
    const turning = createTurning(SEATS);
    turning.turnBy(0.07);

    turning.spinTo('four', { turns, seconds: 2.5, isThrown: true });
    turning.advance(1);
    expect(Math.sign(turning.turned())).toBe(Math.sign(turns));

    turning.advance(1.5);
    expect(seatAt(0, { seats: SEATS, turned: turning.turned() })).toBe('four');
  });

  it('settles on the nearest seat when a hand leaves it between two', () => {
    const turning = createTurning(SEATS);
    turning.turnBy(0.27);

    turning.settle();
    turning.advance(ROLL_SECONDS);

    expect(turning.turned()).toBeCloseTo(0.2);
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

  it('comes in turning clockwise, and stops where it rested', () => {
    const turning = createTurning(SEATS);

    turning.arrive();
    const turnedAtFirst = turning.turned();
    turning.advance(ARRIVAL.seconds / 2);
    const turnedHalfway = turning.turned();
    turning.advance(ARRIVAL.seconds);

    expect(turnedAtFirst).toBeCloseTo(-ARRIVAL.turns);
    expect(turnedHalfway).toBeGreaterThan(turnedAtFirst);
    expect(turning.turned()).toBeCloseTo(0);
  });
});
