import { describe, expect, it } from 'vitest';
import { nearestSeat, nearestStopOn, pegCountFor, seatAt, seatsFor, stopAfterSpin } from './seats';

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

const SIX_SEATS = ['one', 'two', 'one', 'two', 'one', 'two'];
const FIVE_SEATS = ['one', 'two', 'three', 'four', 'five'];

describe('the seat at a place of the wheel', () => {
  it.each([
    { place: 0, turned: 0, name: 'one' },
    { place: 0.2, turned: 0, name: 'two' },
    { place: -0.2, turned: 0, name: 'five' },
    { place: 0, turned: 0.2, name: 'five' },
    { place: 0.45, turned: 2.2, name: 'two' },
  ])('is $name, $place of a turn from the top once it has turned by $turned', ({ place, turned, name }) => {
    expect(seatAt(place, { seats: FIVE_SEATS, turned })).toBe(name);
  });
});

describe.each([
  { way: 'clockwise', turns: 1.7 },
  { way: 'anticlockwise', turns: -1.7 },
])('where the wheel stops when it is launched $way', ({ turns }) => {
  it.each([
    { seats: SIX_SEATS, name: 'one', turned: 0 },
    { seats: SIX_SEATS, name: 'two', turned: 0 },
    { seats: SIX_SEATS, name: 'one', turned: 1.87 },
    { seats: FIVE_SEATS, name: 'four', turned: -3.3 },
  ])('has $name at the top, from $turned', ({ seats, name, turned }) => {
    const stop = stopAfterSpin(name, { seats, turned, turns });

    expect(seatAt(0, { seats, turned: stop })).toBe(name);
    expect(distanceToTheMiddleOfASeat(stop, seats.length)).toBeCloseTo(0);
  });

  it('is the first one past the end of the spin, less than a turn further', () => {
    for (const name of FIVE_SEATS) {
      const turned = 0.13;
      const way = (stopAfterSpin(name, { seats: FIVE_SEATS, turned, turns }) - turned) * Math.sign(turns);

      expect(way).toBeGreaterThanOrEqual(Math.abs(turns));
      expect(way).toBeLessThan(Math.abs(turns) + 1);
    }
  });
});

describe('the nearest seat', () => {
  it.each([
    { turned: 0.07, stop: 0 },
    { turned: 0.13, stop: 0.2 },
    { turned: -1.13, stop: -1.2 },
  ])('is at the top at $stop when a hand has left the wheel at $turned', ({ turned, stop }) => {
    expect(nearestSeat({ seats: FIVE_SEATS, turned })).toBeCloseTo(stop);
  });
});

describe('the nearest stop on a portfolio', () => {
  it('is where the wheel is when it is already there', () => {
    expect(nearestStopOn('one', { seats: SIX_SEATS, turned: 2 })).toBeCloseTo(2);
  });

  it.each([
    { name: 'five', stop: 0.2 },
    { name: 'two', stop: -0.2 },
    { name: 'three', stop: -0.4 },
  ])('takes the shortest way to $name', ({ name, stop }) => {
    expect(nearestStopOn(name, { seats: FIVE_SEATS, turned: 0 })).toBeCloseTo(stop);
  });
});

function distanceToTheMiddleOfASeat(turned: number, seatCount: number): number {
  return Math.abs(turned * seatCount - Math.round(turned * seatCount));
}
