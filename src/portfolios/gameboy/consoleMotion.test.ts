import { describe, expect, it } from 'vitest';
import {
  canReachButtons,
  canTurn,
  type ConsoleMotion,
  followVisitor,
  isAtRest,
  turnConsole,
  type Visitor,
} from './consoleMotion';
import { type Framing, JOURNEY_LENGTH, poseAt } from './journey';

const HUGE_DRAG = { x: 5000, y: 5000, pointerType: 'mouse' };
const FRAME = 1 / 60;

function stoppedAt(framing: Framing): ConsoleMotion {
  return { scrolled: scrollTo(framing), turn: { sideways: 0, tilt: 0 } };
}

function scrollTo(framing: Framing): number {
  for (let scrolled = 0; scrolled <= JOURNEY_LENGTH; scrolled += 0.1) {
    const { from, to } = poseAt(scrolled);
    if (from === framing && to === framing) return scrolled;
  }
  throw new Error(`The journey never stops at ${framing}`);
}

describe('turning the console', () => {
  it('follows the pointer to the right, and leans with it', () => {
    const { turn } = turnConsole(stoppedAt('threeQuarter'), { x: 40, y: 20, pointerType: 'mouse' });

    expect(turn.sideways).toBeGreaterThan(0);
    expect(turn.tilt).toBeGreaterThan(0);
  });

  it('only turns sideways under a finger, which scrolls the page when it goes up or down', () => {
    const { turn } = turnConsole(stoppedAt('threeQuarter'), { x: 40, y: 20, pointerType: 'touch' });

    expect(turn.sideways).toBeGreaterThan(0);
    expect(turn.tilt).toBe(0);
  });

  it('shows its back once open, and goes no further', () => {
    const { turn } = turnConsole(stoppedAt('threeQuarter'), HUGE_DRAG);

    expect(turn.sideways).toBeCloseTo(Math.PI);
    expect(turn.tilt).toBeLessThan(Math.PI / 4);
  });

  it('turns as far to the left as to the right', () => {
    const { turn } = turnConsole(stoppedAt('threeQuarter'), { ...HUGE_DRAG, x: -5000 });

    expect(turn.sideways).toBeCloseTo(-Math.PI);
  });

  it('keeps its buttons in sight where one plays', () => {
    const { turn } = turnConsole(stoppedAt('play'), HUGE_DRAG);

    expect(turn.sideways).toBeGreaterThan(0);
    expect(turn.sideways).toBeLessThan(Math.PI / 6);
  });

  it.each(['closed', 'screen'] as const)('does not turn when %s, where the visitor scrolls', (framing) => {
    const { turn } = turnConsole(stoppedAt(framing), HUGE_DRAG);

    expect(turn).toEqual({ sideways: 0, tilt: 0 });
    expect(canTurn(stoppedAt(framing))).toBe(false);
  });

  it.each(['threeQuarter', 'play'] as const)('can be turned at %s', (framing) => {
    expect(canTurn(stoppedAt(framing))).toBe(true);
  });
});

describe('reaching the buttons with a finger or the mouse', () => {
  const ALL_ALONG = Array.from({ length: 101 }, (_, step) => (step / 100) * JOURNEY_LENGTH);
  const facing = (scrolled: number): ConsoleMotion => ({ scrolled, turn: { sideways: 0, tilt: 0 } });

  it('is possible from the first view of the open console, until the screen fills the view', () => {
    const first = scrollTo('threeQuarter');
    const last = scrollTo('screen');
    const reached = ALL_ALONG.filter((scrolled) => scrolled >= first && scrolled < last).map(facing);

    expect(reached.every(canReachButtons)).toBe(true);
    expect(canReachButtons(facing(last))).toBe(false);
  });

  it('is not while the lid covers them', () => {
    expect(
      ALL_ALONG.filter((scrolled) => poseAt(scrolled).from === 'closed')
        .map(facing)
        .some(canReachButtons),
    ).toBe(false);
  });

  it('is not once the visitor turned the console away', () => {
    expect(canReachButtons(turnConsole(stoppedAt('threeQuarter'), HUGE_DRAG))).toBe(false);
  });
});

describe('following the visitor', () => {
  const visitorAt = (framing: Framing, wishes: Partial<Visitor> = {}): Visitor => ({
    scrolled: scrollTo(framing),
    isHolding: false,
    steering: 0,
    prefersLessMotion: false,
    ...wishes,
  });

  it('travels towards the scroll of the visitor, then rests there', () => {
    const visitor = visitorAt('play');
    const started = followVisitor(stoppedAt('closed'), visitor, FRAME);
    const arrived = framesLater(started, visitor, 180);

    expect(started.scrolled).toBeGreaterThan(0);
    expect(started.scrolled).toBeLessThan(visitor.scrolled);
    expect(isAtRest(started, visitor)).toBe(false);
    expect(arrived.scrolled).toBe(visitor.scrolled);
    expect(isAtRest(arrived, visitor)).toBe(true);
  });

  it('comes back in place once let go', () => {
    const visitor = visitorAt('threeQuarter');
    const released = turnConsole(stoppedAt('threeQuarter'), HUGE_DRAG);
    const back = framesLater(released, visitor, 180);

    expect(isAtRest(released, visitor)).toBe(false);
    expect(back.turn).toEqual({ sideways: 0, tilt: 0 });
    expect(isAtRest(back, visitor)).toBe(true);
  });

  it('stays turned for as long as the visitor holds it, without drawing', () => {
    const visitor = visitorAt('closed', { isHolding: true });
    const held = turnConsole(stoppedAt('closed'), HUGE_DRAG);

    expect(framesLater(held, visitor, 180)).toEqual(held);
    expect(isAtRest(held, visitor)).toBe(true);
  });

  it('faces the screen again when the visitor scrolls to it while holding', () => {
    const visitor = visitorAt('screen', { isHolding: true });
    const held = turnConsole(stoppedAt('closed'), HUGE_DRAG);

    expect(framesLater(held, visitor, 180).turn).toEqual({ sideways: 0, tilt: 0 });
  });

  it('turns for as long as an arrow key is down, then comes back', () => {
    const steered = framesLater(stoppedAt('threeQuarter'), visitorAt('threeQuarter', { steering: 1 }), 10);
    const steeredLonger = framesLater(steered, visitorAt('threeQuarter', { steering: 1 }), 10);

    expect(steered.turn.sideways).toBeGreaterThan(0);
    expect(steeredLonger.turn.sideways).toBeGreaterThan(steered.turn.sideways);
    expect(isAtRest(steered, visitorAt('threeQuarter', { steering: 1 }))).toBe(false);
    expect(framesLater(steeredLonger, visitorAt('threeQuarter'), 180)).toEqual(stoppedAt('threeQuarter'));
  });

  it('shows its back from the keyboard too, on either side', () => {
    const steered = framesLater(stoppedAt('threeQuarter'), visitorAt('threeQuarter', { steering: -1 }), 180);

    expect(steered.turn.sideways).toBeCloseTo(-Math.PI);
  });

  describe('who prefers less motion', () => {
    it('goes from one stop to the next at once', () => {
      const visitor = visitorAt('play', { prefersLessMotion: true });

      expect(followVisitor(stoppedAt('closed'), visitor, FRAME)).toEqual(stoppedAt('play'));
    });

    it('is never shown the console between two stops', () => {
      const visitor = visitorAt('closed', { scrolled: 0.5, prefersLessMotion: true });
      const { scrolled } = followVisitor(stoppedAt('closed'), visitor, FRAME);

      expect(poseAt(scrolled)).toEqual(poseAt(0));
      expect(isAtRest({ ...stoppedAt('closed'), scrolled }, visitor)).toBe(true);
    });

    it('finds the console back in place as soon as it is let go', () => {
      const visitor = visitorAt('closed', { prefersLessMotion: true });
      const released = turnConsole(stoppedAt('closed'), HUGE_DRAG);

      expect(followVisitor(released, visitor, FRAME)).toEqual(stoppedAt('closed'));
    });
  });
});

function framesLater(motion: ConsoleMotion, visitor: Visitor, frames: number): ConsoleMotion {
  return Array.from({ length: frames }).reduce<ConsoleMotion>((shown) => followVisitor(shown, visitor, FRAME), motion);
}
