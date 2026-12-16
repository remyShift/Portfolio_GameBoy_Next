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

const HUGE_DRAG = { x: 5000, y: 5000 };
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
function draggedAt(framing: Framing, drag: Drag, visitor = visitorAt(framing)): ConsoleMotion {
  return framesLater(turnConsole(stoppedAt(framing), drag), { ...visitor, isHolding: true }, 180);
}

/** The console under a pointer that moves fast, just before it lets go. */
function thrownAt(framing: Framing): ConsoleMotion {
  const held = visitorAt(framing, { isHolding: true });
  return Array.from({ length: 8 }).reduce<ConsoleMotion>(
    (motion) => followVisitor(turnConsole(motion, { x: 12, y: 2 }), held, FRAME),
    stoppedAt(framing),
  );
}

describe('turning the console', () => {
  it('follows the pointer to the right, and leans with it', () => {
    const { turn } = draggedAt('threeQuarter', { x: 40, y: 5 });

    expect(turn.sideways).toBeGreaterThan(0);
    expect(turn.tilt).toBeGreaterThan(0);
  });

  it('catches up with the pointer smoothly, in a few frames', () => {
    const dragged = turnConsole(stoppedAt('threeQuarter'), { x: 40, y: 0 });
    const visitor = visitorAt('threeQuarter', { isHolding: true });
    const { sideways } = draggedAt('threeQuarter', { x: 40, y: 0 }).turn;

    expect(framesLater(dragged, visitor, 1).turn.sideways).toBeLessThan(sideways / 2);
    expect(framesLater(dragged, visitor, 12).turn.sideways).toBeGreaterThan(sideways * 0.9);
  });

  it.each(['threeQuarter', 'play'] as const)(
    'turns all the way round at %s, as many times as it is asked',
    (framing) => {
      const drags = Array.from({ length: 40 }, () => ({ x: 50, y: 0 }));
      const held = visitorAt(framing, { isHolding: true });
      let motion = stoppedAt(framing);
      const turns = drags.map((drag) => {
        motion = framesLater(turnConsole(motion, drag), held, 10);
        return motion.turn.sideways;
      });

      const timesItShowsItsBack = turns.filter((turn, index) => turn < 0 && (turns[index - 1] ?? 0) > 0).length;
      expect(timesItShowsItsBack).toBeGreaterThanOrEqual(2);
      expect(turns.every((turn) => Math.abs(turn) <= Math.PI)).toBe(true);
    },
  );

  it('leans far enough to be seen from above and from the edge, and no further', () => {
    const leaned = draggedAt('threeQuarter', HUGE_DRAG).turn.tilt;

    expect(leaned).toBeGreaterThan(0.6);
    expect(leaned).toBeLessThan(Math.PI / 3);
    expect(draggedAt('threeQuarter', { ...HUGE_DRAG, y: -5000 }).turn.tilt).toBeCloseTo(-leaned);
  });

  it('leans back as soon as the pointer comes back, however far it went', () => {
    const farAway = turnConsole(stoppedAt('threeQuarter'), HUGE_DRAG);
    const back = turnConsole(farAway, { x: 0, y: -50 });

    const held = visitorAt('threeQuarter', { isHolding: true });
    expect(framesLater(back, held, 180).turn.tilt).toBeLessThan(framesLater(farAway, held, 180).turn.tilt - 0.3);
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

  it.each([
    ['turned', { x: 200, y: 0 }],
    ['leaning', { x: 0, y: 80 }],
  ])('is not once the visitor left the console %s', (_, drag) => {
    expect(canReachButtons(draggedAt('threeQuarter', drag))).toBe(false);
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

  it('stays the way it is left, and stops drawing', () => {
    const visitor = visitorAt('threeQuarter');
    const held = draggedAt('threeQuarter', { x: 100, y: 40 });
    const left = framesLater(held, visitor, 240);

    expect(left.turn).toEqual(held.turn);
    expect(isAtRest(left, visitor)).toBe(true);
  });

  it('glides when it is thrown, then stops', () => {
    const visitor = visitorAt('threeQuarter');
    const thrown = thrownAt('threeQuarter');
    const gliding = framesLater(thrown, visitor, 10);
    const stopped = framesLater(thrown, visitor, 300);

    expect(gliding.turn.sideways).toBeGreaterThan(thrown.turn.sideways + 0.3);
    expect(isAtRest(gliding, visitor)).toBe(false);
    expect(isAtRest(stopped, visitor)).toBe(true);
    expect(stopped.turn).not.toEqual(IN_PLACE);
  });

  it('stops where it is when the visitor catches it while it glides', () => {
    const gliding = framesLater(thrownAt('threeQuarter'), visitorAt('threeQuarter'), 12);
    const caught = framesLater(gliding, visitorAt('threeQuarter', { isHolding: true }), 60);

    expect(Math.abs(caught.turn.sideways - gliding.turn.sideways)).toBeLessThan(0.1);
    expect(Math.abs(caught.turn.tilt - gliding.turn.tilt)).toBeLessThan(0.1);
  });

  it('goes back in place as soon as the visitor scrolls, without a jolt', () => {
    const left = framesLater(draggedAt('threeQuarter', { x: 100, y: 40 }), visitorAt('threeQuarter'), 10);
    const scrolling = visitorAt('threeQuarter', { scrolled: scrollTo('threeQuarter') + 0.1 });
    const turnAfter = (frames: number) => framesLater(left, scrolling, frames).turn.sideways;

    expect(left.turn.sideways - turnAfter(1)).toBeLessThan(turnAfter(10) - turnAfter(11));
    expect(framesLater(left, scrolling, 240)).toEqual(consoleAt(scrolling.scrolled));
  });

  it('does not stop on its way back when the page does', () => {
    const left = draggedAt('threeQuarter', { x: 100, y: 0 });
    const scrolled = scrollTo('threeQuarter') + 0.1;
    const onItsWayBack = framesLater(left, visitorAt('threeQuarter', { scrolled }), 5);

    expect(framesLater(onItsWayBack, visitorAt('threeQuarter', { scrolled }), 240).turn).toEqual(IN_PLACE);
  });

  it.each([
    ['right', 500],
    ['left', -500],
  ])('goes back the shortest way round when it is turned far to the %s', (_, x) => {
    const left = draggedAt('threeQuarter', { x, y: 0 });
    const visitor = visitorAt('play');
    const turns = [10, 20, 30, 40].map((frames) => Math.abs(framesLater(left, visitor, frames).turn.sideways));

    expect(Math.max(...turns)).toBeLessThanOrEqual(Math.abs(left.turn.sideways));
    expect(framesLater(left, visitor, 240)).toEqual(stoppedAt('play'));
  });

  it('comes back in place as soon as it is let go where one plays', () => {
    const visitor = visitorAt('play');

    expect(framesLater(draggedAt('play', { x: 300, y: 60 }), visitor, 240)).toEqual(stoppedAt('play'));
    expect(framesLater(thrownAt('play'), visitor, 240)).toEqual(stoppedAt('play'));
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

  it('turns for as long as an arrow key is down, then stays there', () => {
    const visitor = visitorAt('threeQuarter');
    const steered = framesLater(stoppedAt('threeQuarter'), visitorAt('threeQuarter', { steering: 1 }), 10);
    const steeredLonger = framesLater(steered, visitorAt('threeQuarter', { steering: 1 }), 10);
    const left = framesLater(steeredLonger, visitor, 240);

    expect(steered.turn.sideways).toBeGreaterThan(0);
    expect(steeredLonger.turn.sideways).toBeGreaterThan(steered.turn.sideways);
    expect(isAtRest(steered, visitorAt('threeQuarter', { steering: 1 }))).toBe(false);
    expect(left.turn.sideways).toBeGreaterThanOrEqual(steeredLonger.turn.sideways);
    expect(isAtRest(left, visitor)).toBe(true);
  });

  it('shows its back from the keyboard too, on either side', () => {
    const steered = framesLater(stoppedAt('threeQuarter'), visitorAt('threeQuarter', { steering: -1 }), 88);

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

    it('finds the console where it was left, without a glide', () => {
      const visitor = visitorAt('threeQuarter', { prefersLessMotion: true });
      const held = draggedAt('threeQuarter', { x: 100, y: 0 }, visitor);

      expect(followVisitor(held, visitor, FRAME).turn).toEqual(held.turn);
      expect(isAtRest(followVisitor(held, visitor, FRAME), visitor)).toBe(true);
    });

    it('finds it back in place at once where one plays', () => {
      const visitor = visitorAt('play', { prefersLessMotion: true });

      expect(followVisitor(draggedAt('threeQuarter', HUGE_DRAG), visitor, FRAME)).toEqual(stoppedAt('play'));
    });
  });
});
