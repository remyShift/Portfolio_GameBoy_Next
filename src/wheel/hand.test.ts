import { describe, expect, it } from 'vitest';
import { createHand, launchOf, type Place } from './hand';

// On a screen, y goes down.
const WHEEL = { center: { x: 200, y: 300 }, radius: 180 };
const ABOVE: Place = { x: 200, y: 150 };
const BELOW: Place = { x: 200, y: 450 };
const ON_THE_LEFT: Place = { x: 50, y: 300 };

describe('a hand on the wheel', () => {
  it.each([
    { start: ABOVE, move: 'to the right above the center', end: { x: 260, y: 150 }, direction: 1 },
    { start: ABOVE, move: 'to the left above the center', end: { x: 140, y: 150 }, direction: -1 },
    { start: BELOW, move: 'to the right below the center', end: { x: 260, y: 450 }, direction: -1 },
    { start: ON_THE_LEFT, move: 'up on the left', end: { x: 50, y: 240 }, direction: 1 },
    { start: ON_THE_LEFT, move: 'down on the left', end: { x: 50, y: 360 }, direction: -1 },
  ])('turns it the way it goes: $move', ({ start, end, direction }) => {
    const hand = createHand(start, WHEEL);

    expect(Math.sign(hand.moveTo(end))).toBe(direction);
    expect(hand.direction()).toBe(direction);
  });

  it('holds the wheel where it took it: a quarter of a turn from the top to the right', () => {
    const hand = createHand(ABOVE, WHEEL);

    const turned = [
      { x: 306, y: 194 },
      { x: 350, y: 300 },
    ].map(hand.moveTo);

    expect(turned[0]! + turned[1]!).toBeCloseTo(0.25);
  });

  it('does not send the wheel flying from near its center', () => {
    const hand = createHand({ x: 200, y: 299 }, WHEEL);

    expect(Math.abs(hand.moveTo({ x: 212, y: 301 }))).toBeLessThan(0.05);
  });

  it('presses rather than turns as long as it hardly moves', () => {
    const hand = createHand(ABOVE, WHEEL);

    expect(hand.moveTo({ x: 205, y: 152 })).toBe(0);
    expect(hand.isPressing()).toBe(true);

    hand.moveTo({ x: 230, y: 152 });
    expect(hand.isPressing()).toBe(false);

    hand.moveTo(ABOVE);
    expect(hand.isPressing()).toBe(false);
  });

  it('throws the wheel the way it was going when it lets go, not the way it pulled it back first', () => {
    const hand = createHand(ABOVE, WHEEL);

    for (const x of [180, 160, 140, 120]) hand.moveTo({ x, y: 150 });
    expect(hand.direction()).toBe(-1);

    for (const x of [140, 170, 200]) hand.moveTo({ x, y: 150 });
    expect(hand.direction()).toBe(1);
  });

  it('throws it clockwise when it goes straight through the center, where no way is better than the other', () => {
    const hand = createHand(ABOVE, WHEEL);

    hand.moveTo({ x: 200, y: 200 });

    expect(hand.direction()).toBe(1);
  });
});

describe('what a hand does when it lets go of the wheel', () => {
  it('launches a wheel that waits, with a mere press', () => {
    const hand = createHand(ABOVE, WHEEL);

    expect(launchOf(hand, 'still', { isTakenAway: false })).toEqual({ direction: 1, isThrown: false });
  });

  it.each(['still', 'stopped'] as const)('throws a wheel that is %s the way it was turning it', (stage) => {
    const hand = createHand(ABOVE, WHEEL);
    hand.moveTo({ x: 120, y: 150 });

    expect(launchOf(hand, stage, { isTakenAway: false })).toEqual({ direction: -1, isThrown: true });
  });

  it('does not lose a result that the visitor only presses', () => {
    const hand = createHand(ABOVE, WHEEL);

    expect(launchOf(hand, 'stopped', { isTakenAway: false })).toBeNull();
  });

  it.each(['still', 'stopped'] as const)('throws a wheel that is %s when the phone takes the finger away', (stage) => {
    const hand = createHand(ABOVE, WHEEL);
    hand.moveTo({ x: 120, y: 150 });

    expect(launchOf(hand, stage, { isTakenAway: true })).toEqual({ direction: -1, isThrown: true });
  });

  it('launches nothing when the phone takes away a finger that has only pressed', () => {
    const hand = createHand(ABOVE, WHEEL);

    expect(launchOf(hand, 'still', { isTakenAway: true })).toBeNull();
  });
});
