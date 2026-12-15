import { describe, expect, it } from 'vitest';
import type { Drag } from '@/scene/followDrag';
import {
  canReachButtons,
  canTurn,
  consoleAt,
  type ConsoleMotion,
  followVisitor,
  isAtRest,
  turnConsole,
  type Visitor,
} from './consoleMotion';
import { type Framing, JOURNEY_LENGTH, poseAt } from './journey';

const HUGE_DRAG = { x: 5000, y: 5000, pointerType: 'mouse' };
const FRAME = 1 / 60;
const IN_PLACE = { sideways: 0, tilt: 0 };

function stoppedAt(framing: Framing): ConsoleMotion {
  return consoleAt(scrollTo(framing));
}

function scrollTo(framing: Framing): number {
  for (let scrolled = 0; scrolled <= JOURNEY_LENGTH; scrolled += 0.1) {
    const { from, to } = poseAt(scrolled);
    if (from === framing && to === framing) return scrolled;
  }
  throw new Error(`The journey never stops at ${framing}`);
}

function visitorAt(framing: Framing, wishes: Partial<Visitor> = {}): Visitor {
  return { scrolled: scrollTo(framing), isHolding: false, steering: 0, prefersLessMotion: false, ...wishes };
}

function framesLater(motion: ConsoleMotion, visitor: Visitor, frames: number): ConsoleMotion {
  return Array.from({ length: frames }).reduce<ConsoleMotion>((shown) => followVisitor(shown, visitor, FRAME), motion);
}

/** The console once it has caught up with a pointer that is still down. */
function draggedAt(framing: Framing, drag: Drag): ConsoleMotion {
  return framesLater(turnConsole(stoppedAt(framing), drag), visitorAt(framing, { isHolding: true }), 180);
}

describe('turning the console', () => {
  it('follows the pointer to the right, and leans with it', () => {
    const { turn } = draggedAt('threeQuarter', { x: 40, y: 5, pointerType: 'mouse' });

    expect(turn.sideways).toBeGreaterThan(0);
    expect(turn.tilt).toBeGreaterThan(0);
  });

  it('only turns sideways under a finger, which scrolls the page when it goes up or down', () => {
    const { turn } = draggedAt('threeQuarter', { x: 40, y: 20, pointerType: 'touch' });

    expect(turn.sideways).toBeGreaterThan(0);
    expect(turn.tilt).toBe(0);
  });

  it('catches up with the pointer smoothly, in a few frames', () => {
    const dragged = turnConsole(stoppedAt('threeQuarter'), { x: 40, y: 0, pointerType: 'mouse' });
    const visitor = visitorAt('threeQuarter', { isHolding: true });
    const { sideways } = draggedAt('threeQuarter', { x: 40, y: 0, pointerType: 'mouse' }).turn;

    expect(framesLater(dragged, visitor, 1).turn.sideways).toBeLessThan(sideways / 2);
    expect(framesLater(dragged, visitor, 12).turn.sideways).toBeGreaterThan(sideways * 0.9);
  });

  it('resists more and more near its limit, instead of hitting it', () => {
    const turnAfter = (x: number) => draggedAt('play', { x, y: 0, pointerType: 'mouse' }).turn.sideways;
    const turnsPerPixels = [5, 10, 15, 20].map((x) => turnAfter(x) - turnAfter(x - 5));

    expect(turnsPerPixels.every((turn) => turn > 0)).toBe(true);
    expect(turnsPerPixels.at(-1)).toBeLessThan((turnsPerPixels[0] ?? 0) / 2);
  });

  it('comes back as soon as the pointer does, however far it went', () => {
    const farAway = turnConsole(stoppedAt('threeQuarter'), HUGE_DRAG);
    const back = turnConsole(farAway, { x: -400, y: 0, pointerType: 'mouse' });

    const held = visitorAt('threeQuarter', { isHolding: true });
    expect(framesLater(back, held, 180).turn.sideways).toBeLessThan(
      framesLater(farAway, held, 180).turn.sideways - 0.5,
    );
  });

  it('shows its back once open, and goes no further', () => {
    const { turn } = draggedAt('threeQuarter', HUGE_DRAG);

    expect(turn.sideways).toBeGreaterThan(Math.PI * 0.9);
    expect(turn.sideways).toBeLessThanOrEqual(Math.PI);
    expect(turn.tilt).toBeLessThan(Math.PI / 4);
  });

  it('turns as far to the left as to the right', () => {
    const { turn } = draggedAt('threeQuarter', { ...HUGE_DRAG, x: -5000 });

    expect(turn.sideways).toBeCloseTo(-draggedAt('threeQuarter', HUGE_DRAG).turn.sideways);
  });

  it('keeps its buttons in sight where one plays', () => {
    const { turn } = draggedAt('play', HUGE_DRAG);

    expect(turn.sideways).toBeGreaterThan(0);
    expect(turn.sideways).toBeLessThan(Math.PI / 6);
  });

  it.each(['closed', 'screen'] as const)('does not turn when %s, where the visitor scrolls', (framing) => {
    expect(draggedAt(framing, HUGE_DRAG).turn).toEqual(IN_PLACE);
    expect(canTurn(stoppedAt(framing))).toBe(false);
  });

  it.each(['threeQuarter', 'play'] as const)('can be turned at %s', (framing) => {
    expect(canTurn(stoppedAt(framing))).toBe(true);
  });
});

describe('reaching the buttons with a finger or the mouse', () => {
  const ALL_ALONG = Array.from({ length: 101 }, (_, step) => (step / 100) * JOURNEY_LENGTH);

  it('is possible from the first view of the open console, until the screen fills the view', () => {
    const first = scrollTo('threeQuarter');
    const last = scrollTo('screen');
    const reached = ALL_ALONG.filter((scrolled) => scrolled >= first && scrolled < last).map(consoleAt);

    expect(reached.every(canReachButtons)).toBe(true);
    expect(canReachButtons(consoleAt(last))).toBe(false);
  });

  it('is not while the lid covers them', () => {
    expect(
      ALL_ALONG.filter((scrolled) => poseAt(scrolled).from === 'closed')
        .map(consoleAt)
        .some(canReachButtons),
    ).toBe(false);
  });

  it('is not once the visitor turned the console away', () => {
    expect(canReachButtons(draggedAt('threeQuarter', HUGE_DRAG))).toBe(false);
  });
});

describe('following the visitor', () => {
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

  it('comes back in place once let go, without a jolt', () => {
    const visitor = visitorAt('threeQuarter');
    const held = draggedAt('threeQuarter', { x: 100, y: 0, pointerType: 'mouse' });
    const firstStep = held.turn.sideways - framesLater(held, visitor, 1).turn.sideways;
    const laterStep = framesLater(held, visitor, 10).turn.sideways - framesLater(held, visitor, 11).turn.sideways;

    expect(firstStep).toBeLessThan(laterStep);
    const back = framesLater(held, visitor, 240);
    expect(back).toEqual(stoppedAt('threeQuarter'));
    expect(isAtRest(back, visitor)).toBe(true);
  });

  it.each([
    ['a little', { x: 100, y: 0, pointerType: 'mouse' }],
    ['as far as it goes', HUGE_DRAG],
  ])('stops where it is when the visitor catches it on its way back, turned %s', (_, drag) => {
    const onItsWayBack = framesLater(draggedAt('threeQuarter', drag), visitorAt('threeQuarter'), 12);
    const caught = framesLater(onItsWayBack, visitorAt('threeQuarter', { isHolding: true }), 60);

    expect(Math.abs(caught.turn.sideways - onItsWayBack.turn.sideways)).toBeLessThan(0.1);
    expect(Math.abs(caught.turn.tilt - onItsWayBack.turn.tilt)).toBeLessThan(0.1);
  });

  it('follows the pointer from where it was caught', () => {
    const held = visitorAt('threeQuarter', { isHolding: true });
    const onItsWayBack = framesLater(draggedAt('threeQuarter', HUGE_DRAG), visitorAt('threeQuarter'), 12);
    const turnedBack = turnConsole(onItsWayBack, { x: -50, y: 0, pointerType: 'touch' });
    const { sideways } = framesLater(turnedBack, held, 60).turn;

    expect(sideways).toBeLessThan(onItsWayBack.turn.sideways);
    expect(sideways).toBeGreaterThan(onItsWayBack.turn.sideways / 2);
  });

  it('carries on a little when it is thrown, before it comes back', () => {
    const held = visitorAt('threeQuarter', { isHolding: true });
    const thrown = Array.from({ length: 8 }).reduce<ConsoleMotion>(
      (motion) => followVisitor(turnConsole(motion, { x: 12, y: 0, pointerType: 'touch' }), held, FRAME),
      stoppedAt('threeQuarter'),
    );

    expect(framesLater(thrown, visitorAt('threeQuarter'), 3).turn.sideways).toBeGreaterThan(thrown.turn.sideways);
  });

  it('stays turned for as long as the visitor holds it, without drawing', () => {
    const visitor = visitorAt('threeQuarter', { isHolding: true });
    const held = draggedAt('threeQuarter', HUGE_DRAG);

    expect(framesLater(held, visitor, 180)).toEqual(held);
    expect(isAtRest(held, visitor)).toBe(true);
  });

  it('faces the screen again when the visitor scrolls to it while holding', () => {
    const visitor = visitorAt('screen', { isHolding: true });

    expect(framesLater(draggedAt('threeQuarter', HUGE_DRAG), visitor, 240).turn).toEqual(IN_PLACE);
  });

  it('turns for as long as an arrow key is down, then comes back', () => {
    const steered = framesLater(stoppedAt('threeQuarter'), visitorAt('threeQuarter', { steering: 1 }), 10);
    const steeredLonger = framesLater(steered, visitorAt('threeQuarter', { steering: 1 }), 10);

    expect(steered.turn.sideways).toBeGreaterThan(0);
    expect(steeredLonger.turn.sideways).toBeGreaterThan(steered.turn.sideways);
    expect(isAtRest(steered, visitorAt('threeQuarter', { steering: 1 }))).toBe(false);
    expect(framesLater(steeredLonger, visitorAt('threeQuarter'), 240)).toEqual(stoppedAt('threeQuarter'));
  });

  it('shows its back from the keyboard too, on either side', () => {
    const steered = framesLater(stoppedAt('threeQuarter'), visitorAt('threeQuarter', { steering: -1 }), 180);

    expect(steered.turn.sideways).toBeLessThan(-Math.PI * 0.9);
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
      const visitor = visitorAt('threeQuarter', { prefersLessMotion: true });

      expect(followVisitor(draggedAt('threeQuarter', HUGE_DRAG), visitor, FRAME)).toEqual(stoppedAt('threeQuarter'));
    });
  });
});
