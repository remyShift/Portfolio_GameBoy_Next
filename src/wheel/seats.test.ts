import { describe, expect, it } from 'vitest';
import { pegCountFor, seatsFor } from './seats';

describe('the seats of the wheel', () => {
  it('repeats two portfolios around six seats, in turn', () => {
    expect(seatsFor(['one', 'two'])).toEqual(['one', 'two', 'one', 'two', 'one', 'two']);
  });

  it.each([
    { count: 2, seats: 6 },
    { count: 3, seats: 6 },
    { count: 4, seats: 8 },
    { count: 5, seats: 5 },
  ])('has $seats seats for $count portfolios, and as many for each', ({ count, seats }) => {
    const names = Array.from({ length: count }, (_, index) => `portfolio ${index}`);

    const seated = seatsFor(names);

    expect(seated).toHaveLength(seats);
    expect(names.map((name) => seated.filter((seat) => seat === name).length)).toEqual(names.map(() => seats / count));
  });
});

describe('the pegs of the wheel', () => {
  it.each([
    { seats: 5, pegs: 20 },
    { seats: 6, pegs: 24 },
    { seats: 8, pegs: 24 },
  ])('are $pegs around $seats seats, as many for each', ({ seats, pegs }) => {
    expect(pegCountFor(seats)).toBe(pegs);
  });
});
