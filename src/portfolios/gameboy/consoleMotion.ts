import { approach } from '@/scene/approach';
import type { Steering } from '@/scene/followArrows';
import type { Drag } from '@/scene/followDrag';
import { springAfter } from '@/scene/spring';
import { blendAt, closestStopTo, type Framing, poseAt } from './journey';

/** How far the console is turned away from its framing, in radians. */
export interface Turn {
  sideways: number;
  tilt: number;
}

export interface ConsoleMotion {
  /** How far along its journey the console is shown, in screens scrolled. */
  scrolled: number;
  turn: Turn;
  /** How fast it turns, in radians per second. */
  speed: Turn;
  /** How far the visitor pulls it, which can be further than it turns. */
  pull: Turn;
}

export interface Visitor {
  /** How far the page is scrolled, in screens. */
  scrolled: number;
  isHolding: boolean;
  /** Where the arrow keys turn the console. */
  steering: Steering;
  prefersLessMotion: boolean;
}

// Half a turn takes a thumb the width of a phone.
const RADIANS_PER_PIXEL = 0.008;
const RADIANS_PER_SECOND = 2.2;

// Closed, it keeps still: the visitor is there to scroll. Open, half a turn shows its back. Where one plays, the buttons
// stay in sight.
export const SIDEWAYS_LIMITS: Record<Framing, number> = { closed: 0, threeQuarter: Math.PI, play: 0.12, screen: 0 };
export const TILT_LIMITS: Record<Framing, number> = { closed: 0, threeQuarter: 0.25, play: 0.06, screen: 0 };
// Up to this part of its limit, the console turns as much as it is pulled. Then it resists.
const FREE_PART = 0.5;
// In limits. Pulled further, it would not come back as soon as the pointer does.
const FURTHEST_PULL = 1.4;

// Close behind the pointer, but without its jolts. Let go, it takes its time.
const HELD_STIFFNESS = 30;
const RELEASED_STIFFNESS = 5;

// Further than this, the arms of the D-pad no longer point where they say.
const FURTHEST_TURN_TO_PLAY = 0.3;

const IN_PLACE: Turn = { sideways: 0, tilt: 0 };

/** The console in place, as far along its journey. */
export function consoleAt(scrolled: number): ConsoleMotion {
  return { scrolled, turn: IN_PLACE, speed: IN_PLACE, pull: IN_PLACE };
}

export function canTurn({ scrolled }: ConsoleMotion): boolean {
  return limitsAt(scrolled).sideways > 0;
}

/** Whether a finger or the mouse can press the buttons: as soon as the lid is open, and for as long as they are in sight. */
export function canReachButtons({ scrolled, turn }: ConsoleMotion): boolean {
  const { from } = poseAt(scrolled);
  return from !== 'closed' && from !== 'screen' && Math.abs(turn.sideways) <= FURTHEST_TURN_TO_PLAY;
}

export function turnConsole(motion: ConsoleMotion, drag: Drag): ConsoleMotion {
  // Why: up and down, a finger scrolls the page.
  const leaning = drag.pointerType === 'touch' ? 0 : drag.y;
  return pullConsole(motion, { sideways: drag.x * RADIANS_PER_PIXEL, tilt: leaning * RADIANS_PER_PIXEL });
}

/** The console `elapsed` seconds later: it catches up with the scroll and the pointer, and goes back in place once let go. */
export function followVisitor(motion: ConsoleMotion, visitor: Visitor, elapsed: number): ConsoleMotion {
  const delay = visitor.prefersLessMotion ? Infinity : elapsed;
  const scrolled = approach(motion.scrolled, scrollToShow(visitor), delay);
  const steered = visitor.steering * RADIANS_PER_SECOND * elapsed;
  const { pull } = pullConsole({ ...motion, scrolled }, { sideways: steered, tilt: 0 });

  const goal = isHeld(visitor) ? turnFor(pull, scrolled) : IN_PLACE;
  const stiffness = isHeld(visitor) ? HELD_STIFFNESS : RELEASED_STIFFNESS;
  const springOf = (axis: keyof Turn) =>
    springAfter({ position: motion.turn[axis], speed: motion.speed[axis] }, { target: goal[axis], stiffness }, delay);
  const sideways = springOf('sideways');
  const tilt = springOf('tilt');

  const turn = { sideways: sideways.position, tilt: tilt.position };
  return {
    scrolled,
    turn,
    speed: { sideways: sideways.speed, tilt: tilt.speed },
    // Why: caught on its way back, the console stops where it is, as if it had been pulled just that far.
    pull: isHeld(visitor) ? pull : pullFor(turn, scrolled),
  };
}

/** Nothing moves until the visitor does something: the scene can stop drawing. */
export function isAtRest({ scrolled, turn, speed, pull }: ConsoleMotion, visitor: Visitor): boolean {
  const goal = turnFor(isHeld(visitor) ? pull : IN_PLACE, scrolled);
  const isStill = speed.sideways === 0 && speed.tilt === 0 && visitor.steering === 0;
  return scrolled === scrollToShow(visitor) && isStill && turn.sideways === goal.sideways && turn.tilt === goal.tilt;
}

function isHeld({ isHolding, steering }: Visitor): boolean {
  return isHolding || steering !== 0;
}

function scrollToShow({ scrolled, prefersLessMotion }: Visitor): number {
  return prefersLessMotion ? closestStopTo(scrolled) : scrolled;
}

/** How far the console can turn. */
export function limitsAt(scrolled: number): Turn {
  const pose = poseAt(scrolled);
  return { sideways: blendAt(pose, SIDEWAYS_LIMITS), tilt: blendAt(pose, TILT_LIMITS) };
}

function pullConsole(motion: ConsoleMotion, { sideways, tilt }: Turn): ConsoleMotion {
  const limits = limitsAt(motion.scrolled);
  const pulled = (axis: keyof Turn, angle: number) => {
    const furthest = limits[axis] * FURTHEST_PULL;
    return Math.min(Math.max(motion.pull[axis] + angle, -furthest), furthest);
  };
  return { ...motion, pull: { sideways: pulled('sideways', sideways), tilt: pulled('tilt', tilt) } };
}

function turnFor(pull: Turn, scrolled: number): Turn {
  const limits = limitsAt(scrolled);
  return { sideways: resist(pull.sideways, limits.sideways), tilt: resist(pull.tilt, limits.tilt) };
}

/** The pull that turns the console this far. */
function pullFor(turn: Turn, scrolled: number): Turn {
  const limits = limitsAt(scrolled);
  return { sideways: pullThrough(turn.sideways, limits.sideways), tilt: pullThrough(turn.tilt, limits.tilt) };
}

/** The other way round from `resist`. */
function pullThrough(turned: number, limit: number): number {
  const free = limit * FREE_PART;
  const beyond = Math.abs(turned) - free;
  if (limit === 0) return 0;
  if (beyond <= 0) return turned;
  const room = limit - free;
  const pull = beyond < room ? free + room * Math.atanh(beyond / room) : Infinity;
  return Math.sign(turned) * Math.min(pull, limit * FURTHEST_PULL);
}

/** As much as it is pulled at first, then less and less, up to the limit. */
function resist(pull: number, limit: number): number {
  const free = limit * FREE_PART;
  const beyond = Math.abs(pull) - free;
  if (limit === 0) return 0;
  if (beyond <= 0) return pull;
  const room = limit - free;
  return Math.sign(pull) * (free + room * Math.tanh(beyond / room));
}
