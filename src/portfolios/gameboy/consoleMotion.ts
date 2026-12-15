import { approach } from '@/scene/approach';
import type { Steering } from '@/scene/followArrows';
import type { Drag } from '@/scene/followDrag';
import { blendAt, closestStopTo, type Framing, poseAt } from './journey';

/** How far the visitor turned the console away from its framing, in radians. */
export interface Turn {
  sideways: number;
  tilt: number;
}

export interface ConsoleMotion {
  /** How far along its journey the console is shown, in screens scrolled. */
  scrolled: number;
  turn: Turn;
}

export interface Visitor {
  /** How far the page is scrolled, in screens. */
  scrolled: number;
  isHolding: boolean;
  /** Where the arrow keys turn the console. */
  steering: Steering;
  prefersLessMotion: boolean;
}

// Half a turn takes a thumb most of the width of a phone.
const RADIANS_PER_PIXEL = 0.01;
const RADIANS_PER_SECOND = 2.2;

// Closed, it keeps still: the visitor is there to scroll. Open, half a turn shows its back. Where one plays, the buttons
// stay in sight.
const SIDEWAYS_LIMITS: Record<Framing, number> = { closed: 0, threeQuarter: Math.PI, play: 0.25, screen: 0 };
const TILT_LIMITS: Record<Framing, number> = { closed: 0, threeQuarter: 0.25, play: 0.1, screen: 0 };

// Further than this, the arms of the D-pad no longer point where they say.
const FURTHEST_TURN_TO_PLAY = 0.3;

export function canTurn({ scrolled }: ConsoleMotion): boolean {
  return blendAt(poseAt(scrolled), SIDEWAYS_LIMITS) > 0;
}

/** Whether a finger or the mouse can press the buttons: as soon as the lid is open, and for as long as they are in sight. */
export function canReachButtons({ scrolled, turn }: ConsoleMotion): boolean {
  const { from } = poseAt(scrolled);
  return from !== 'closed' && from !== 'screen' && Math.abs(turn.sideways) <= FURTHEST_TURN_TO_PLAY;
}

export function turnConsole({ scrolled, turn }: ConsoleMotion, drag: Drag): ConsoleMotion {
  // Why: up and down, a finger scrolls the page.
  const leaning = drag.pointerType === 'touch' ? 0 : drag.y;
  const turned = {
    sideways: turn.sideways + drag.x * RADIANS_PER_PIXEL,
    tilt: turn.tilt + leaning * RADIANS_PER_PIXEL,
  };
  return { scrolled, turn: limitTurn(turned, scrolled) };
}

/** The console `elapsed` seconds later: it catches up with the scroll, and goes back in place once let go. */
export function followVisitor(motion: ConsoleMotion, visitor: Visitor, elapsed: number): ConsoleMotion {
  const delay = visitor.prefersLessMotion ? Infinity : elapsed;
  const scrolled = approach(motion.scrolled, scrollToShow(visitor), delay);
  if (visitor.isHolding) return { scrolled, turn: limitTurn(motion.turn, scrolled) };

  const turn = visitor.steering
    ? steer(motion.turn, visitor.steering * RADIANS_PER_SECOND * elapsed)
    : returnInPlace(motion.turn, delay);
  return { scrolled, turn: limitTurn(turn, scrolled) };
}

function steer({ sideways, tilt }: Turn, angle: number): Turn {
  return { sideways: sideways + angle, tilt };
}

/** Nothing moves until the visitor does something: the scene can stop drawing. */
export function isAtRest({ scrolled, turn }: ConsoleMotion, visitor: Visitor): boolean {
  const isInPlace = turn.sideways === 0 && turn.tilt === 0 && visitor.steering === 0;
  return scrolled === scrollToShow(visitor) && (visitor.isHolding || isInPlace);
}

function scrollToShow({ scrolled, prefersLessMotion }: Visitor): number {
  return prefersLessMotion ? closestStopTo(scrolled) : scrolled;
}

function returnInPlace({ sideways, tilt }: Turn, elapsed: number): Turn {
  return { sideways: approach(sideways, 0, elapsed), tilt: approach(tilt, 0, elapsed) };
}

function limitTurn({ sideways, tilt }: Turn, scrolled: number): Turn {
  const pose = poseAt(scrolled);
  return {
    sideways: limit(sideways, blendAt(pose, SIDEWAYS_LIMITS)),
    tilt: limit(tilt, blendAt(pose, TILT_LIMITS)),
  };
}

function limit(angle: number, furthest: number): number {
  return Math.min(Math.max(angle, -furthest), furthest);
}
