import { describe, expect, it } from 'vitest';
import { createHand, type Hand, launchOf, type Place } from './hand';
import { PRESS } from './spin';

// On a screen, y goes down.
const WHEEL = { center: { x: 200, y: 300 }, radius: 180 };
const ABOVE: Place = { x: 200, y: 150 };
const BELOW: Place = { x: 200, y: 450 };
const ON_THE_LEFT: Place = { x: 50, y: 300 };
const FRAME = 16;

describe('a hand on the wheel', () => {
  it.each([
    { start: ABOVE, move: 'to the right above the center', end: { x: 260, y: 150 }, way: 1 },
    { start: ABOVE, move: 'to the left above the center', end: { x: 140, y: 150 }, way: -1 },
    { start: BELOW, move: 'to the right below the center', end: { x: 260, y: 450 }, way: -1 },
    { start: ON_THE_LEFT, move: 'up on the left', end: { x: 50, y: 240 }, way: 1 },
    { start: ON_THE_LEFT, move: 'down on the left', end: { x: 50, y: 360 }, way: -1 },
  ])('turns it the way it goes: $move', ({ start, end, way }) => {
    const hand = createHand(start, WHEEL, 0);

    expect(Math.sign(hand.moveTo(end, FRAME))).toBe(way);
    expect(Math.sign(hand.speedAt(FRAME))).toBe(way);
  });

  it('holds the wheel where it took it: a quarter of a turn from the top to the right', () => {
    const hand = createHand(ABOVE, WHEEL, 0);

    const turned = [
      { x: 306, y: 194 },
      { x: 350, y: 300 },
    ].map((place, index) => hand.moveTo(place, (index + 1) * FRAME));

    expect(turned[0]! + turned[1]!).toBeCloseTo(0.25);
  });

  it('does not send the wheel flying from near its center', () => {
    const hand = createHand({ x: 200, y: 299 }, WHEEL, 0);

    expect(Math.abs(hand.moveTo({ x: 212, y: 301 }, FRAME))).toBeLessThan(0.05);
  });

  it('presses rather than turns as long as it hardly moves', () => {
    const hand = createHand(ABOVE, WHEEL, 0);

    expect(hand.moveTo({ x: 205, y: 152 }, FRAME)).toBe(0);
    expect(hand.isPressing()).toBe(true);

    hand.moveTo({ x: 230, y: 152 }, 2 * FRAME);
    expect(hand.isPressing()).toBe(false);

    hand.moveTo(ABOVE, 3 * FRAME);
    expect(hand.isPressing()).toBe(false);
  });
});

describe('the speed of a hand', () => {
  it('is the one that the wheel has under it, in turns per second', () => {
    const hand = createHand(ABOVE, WHEEL, 0);
    const turnsPerSecond = 1.5;

    for (let at = FRAME; at <= 10 * FRAME; at += FRAME) hand.moveTo(onTheRim((turnsPerSecond * at) / 1000), at);

    expect(hand.speedAt(10 * FRAME)).toBeCloseTo(turnsPerSecond);
  });

  it('is the one it has when it lets go, not the one of a pull back before', () => {
    const hand = createHand(ABOVE, WHEEL, 0);

    const end = drag(hand, [180, 160, 140, 120], 0);
    expect(hand.speedAt(end)).toBeLessThan(0);

    const later = drag(hand, [140, 170, 200, 230, 260, 290, 320], end);
    expect(hand.speedAt(later)).toBeGreaterThan(0);
  });

  it('does not count the time that the finger spent on the wheel before it moved', () => {
    const atOnce = createHand(ABOVE, WHEEL, 0);
    const later = createHand(ABOVE, WHEEL, 0);

    const end = drag(atOnce, [215, 250, 285, 320, 355], 0);
    const endLater = drag(later, [215, 250, 285, 320, 355], 2000);

    expect(later.speedAt(endLater)).toBeGreaterThan(atOnce.speedAt(end) * 0.6);
  });

  it('is lost when the finger stops before it lets go', () => {
    const hand = createHand(ABOVE, WHEEL, 0);

    const end = drag(hand, [240, 280, 320], 0);

    expect(hand.speedAt(end + 300)).toBe(0);
  });
});

const LET_GO = { isTakenAway: false, isOnTheWheel: true };

describe('what a hand does when it lets go of the wheel', () => {
  it('launches a wheel that waits, with a mere press', () => {
    expect(launchOf(press(), 'still', LET_GO)).toEqual(PRESS);
  });

  it('launches nothing with a press beside the wheel', () => {
    expect(launchOf(press(), 'still', { ...LET_GO, isOnTheWheel: false })).toBeNull();
  });

  it('does not lose a result that the visitor only presses', () => {
    expect(launchOf(press(), 'stopped', LET_GO)).toBeNull();
  });

  it.each(['still', 'stopped'] as const)('throws a wheel that is %s at the speed of the gesture', (stage) => {
    const gesture = swipe([170, 140, 110, 80]);

    const launch = launchOf(gesture, stage, LET_GO);

    expect(launch?.isThrown).toBe(true);
    expect(launch?.speed).toBeLessThan(-1);
  });

  it('throws the wheel seen from close with the same gesture, which turns it less', () => {
    const closeWheel = { center: { x: 200, y: 600 }, radius: 480 };
    const hand = createHand(ABOVE, closeWheel, 0);

    const at = drag(hand, [208, 216, 224, 232, 240, 248, 256], 0);

    expect(launchOf({ hand, at }, 'stopped', LET_GO)?.isThrown).toBe(true);
  });

  it('goes on with a throw that ends beside the wheel', () => {
    const gesture = swipe([240, 300, 360, 420]);

    expect(launchOf(gesture, 'still', { ...LET_GO, isOnTheWheel: false })?.isThrown).toBe(true);
  });

  it.each(['still', 'stopped'] as const)('launches nothing when it is too slow, with a wheel that is %s', (stage) => {
    const gesture = swipe([215, 216, 217, 218, 219, 220, 221, 222, 223, 224]);

    expect(launchOf(gesture, stage, LET_GO)).toBeNull();
  });

  it.each(['still', 'stopped'] as const)('throws a wheel that is %s when the phone takes the finger away', (stage) => {
    const gesture = swipe([170, 140, 110, 80]);

    expect(launchOf(gesture, stage, { ...LET_GO, isTakenAway: true })?.isThrown).toBe(true);
  });

  it('launches nothing when the phone takes away a finger that has only pressed', () => {
    expect(launchOf(press(), 'still', { ...LET_GO, isTakenAway: true })).toBeNull();
  });
});

function onTheRim(turns: number): Place {
  const angle = turns * 2 * Math.PI;
  return { x: WHEEL.center.x + 150 * Math.sin(angle), y: WHEEL.center.y - 150 * Math.cos(angle) };
}

/** One move per frame above the center. Returns when the last one was. */
function drag(hand: Hand, places: number[], since: number): number {
  places.forEach((x, index) => hand.moveTo({ x, y: ABOVE.y }, since + (index + 1) * FRAME));
  return since + places.length * FRAME;
}

function swipe(places: number[]) {
  const hand = createHand(ABOVE, WHEEL, 0);
  const at = drag(hand, places, 0);
  return { hand, at };
}

function press() {
  return { hand: createHand(ABOVE, WHEEL, 0), at: FRAME };
}
