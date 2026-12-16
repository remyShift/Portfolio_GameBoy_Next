import { approach } from '@/scene/approach';
import type { Steering } from '@/scene/followArrows';
import type { Drag } from '@/scene/followDrag';
import { glideAfter } from '@/scene/glide';
import { type Moving, springAfter } from '@/scene/spring';
import { blendAt, closestStopTo, type Framing, poseAt } from './journey';

/** How far the console is turned away from its framing, in radians. */
export interface Turn {
  /** Between half a turn to the left and half a turn to the right, however many times it went round. */
  sideways: number;
  tilt: number;
}

export interface ConsoleMotion {
  /** How far along its journey the console is shown, in screens scrolled. */
  scrolled: number;
  turn: Turn;
  /** How fast it turns, in radians per second. */
  speed: Turn;
  /** How far the visitor pulls it, which it catches up with. */
  pull: Turn;
  /** The scroll at which the visitor last turned it: it stays the way they left it until they scroll. */
  leftAt: number | null;
}

/** Whether the visitor holds the console, left it turned, or lets it go back in place. */
type Grip = 'held' | 'left' | 'none';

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

const FULL_TURN = Math.PI + Math.PI;
/** Enough to see the console from right above, or from its edge. Further, it would hide behind its lid. */
export const TILT_LIMIT = 0.8;

// Closed or with its screen in the whole view, it keeps still: the visitor is there to scroll.
const FREEDOM: Record<Framing, number> = { closed: 0, threeQuarter: 1, play: 1, screen: 0 };
const FREE_ENOUGH = 0.5;

// Close behind the pointer, but without its jolts. Back in place, it takes its time.
const HELD_STIFFNESS = 30;
const RETURN_STIFFNESS = 5;

// Further than this, the arms of the D-pad no longer point where they say.
const FURTHEST_TURN_TO_PLAY = 0.3;

const IN_PLACE: Turn = { sideways: 0, tilt: 0 };

/** The console in place, as far along its journey. */
export function consoleAt(scrolled: number): ConsoleMotion {
  return { scrolled, turn: IN_PLACE, speed: IN_PLACE, pull: IN_PLACE, leftAt: null };
}

export function canTurn({ scrolled }: ConsoleMotion): boolean {
  return blendAt(poseAt(scrolled), FREEDOM) >= FREE_ENOUGH;
}

/** Whether a finger or the mouse can press the buttons: as soon as the lid is open, and for as long as they are in sight. */
export function canReachButtons({ scrolled, turn }: ConsoleMotion): boolean {
  const { from } = poseAt(scrolled);
  const isFacing = Math.max(Math.abs(turn.sideways), Math.abs(turn.tilt)) <= FURTHEST_TURN_TO_PLAY;
  return from !== 'closed' && from !== 'screen' && isFacing;
}

export function turnConsole(motion: ConsoleMotion, { x, y }: Drag): ConsoleMotion {
  return pullConsole(motion, { sideways: x * RADIANS_PER_PIXEL, tilt: y * RADIANS_PER_PIXEL });
}

/** The console `elapsed` seconds later: it catches up with the scroll and the pointer, glides once thrown, or goes back in place. */
export function followVisitor(motion: ConsoleMotion, visitor: Visitor, elapsed: number): ConsoleMotion {
  const delay = visitor.prefersLessMotion ? Infinity : elapsed;
  const steered = visitor.steering * RADIANS_PER_SECOND * elapsed;
  const scrolled = approach(motion.scrolled, scrollToShow(visitor), delay);
  const pulled = pullConsole({ ...motion, scrolled }, { sideways: steered, tilt: 0 });

  const grip = gripOf(pulled, visitor);
  const sideways = axisAfter(axisOf(pulled, 'sideways'), { grip, limit: Infinity }, delay);
  const tilt = axisAfter(axisOf(pulled, 'tilt'), { grip, limit: TILT_LIMIT }, delay);
  const turn = { sideways: sideways.position, tilt: tilt.position };

  return withoutFullTurns({
    scrolled,
    turn,
    speed: { sideways: sideways.speed, tilt: tilt.speed },
    // Why: caught while it moves, the console stops where it is, as if it had been pulled just that far.
    pull: grip === 'held' ? pulled.pull : turn,
    leftAt: grip === 'none' ? null : scrollToShow(visitor),
  });
}

/** Nothing moves until the visitor does something: the scene can stop drawing. */
export function isAtRest(motion: ConsoleMotion, visitor: Visitor): boolean {
  const { scrolled, turn, speed, pull } = motion;
  const goals: Record<Grip, Turn> = { held: pull, left: turn, none: IN_PLACE };
  const goal = goals[gripOf(motion, visitor)];
  const isStill = speed.sideways === 0 && speed.tilt === 0 && visitor.steering === 0;
  return scrolled === scrollToShow(visitor) && isStill && turn.sideways === goal.sideways && turn.tilt === goal.tilt;
}

function gripOf(motion: ConsoleMotion, visitor: Visitor): Grip {
  if (isHeld(visitor) && canTurn(motion)) return 'held';
  // Why: where one plays, a console left turned away would keep its buttons out of reach.
  const isToPlay = poseAt(motion.scrolled).from === 'play';
  return motion.leftAt === scrollToShow(visitor) && !isToPlay ? 'left' : 'none';
}

interface Axis extends Moving {
  pull: number;
}

function axisOf({ turn, speed, pull }: ConsoleMotion, axis: keyof Turn): Axis {
  return { position: turn[axis], speed: speed[axis], pull: pull[axis] };
}

function axisAfter(axis: Axis, { grip, limit }: { grip: Grip; limit: number }, elapsed: number): Moving {
  if (grip === 'left') return glideAfter(axis, limit, elapsed);
  if (grip === 'held') return springAfter(axis, { target: axis.pull, stiffness: HELD_STIFFNESS }, elapsed);
  return springAfter(axis, { target: 0, stiffness: RETURN_STIFFNESS }, elapsed);
}

function isHeld({ isHolding, steering }: Visitor): boolean {
  return isHolding || steering !== 0;
}

function scrollToShow({ scrolled, prefersLessMotion }: Visitor): number {
  return prefersLessMotion ? closestStopTo(scrolled) : scrolled;
}

function pullConsole(motion: ConsoleMotion, { sideways, tilt }: Turn): ConsoleMotion {
  if (!canTurn(motion)) return motion;
  const leaning = Math.min(Math.max(motion.pull.tilt + tilt, -TILT_LIMIT), TILT_LIMIT);
  return { ...motion, pull: { sideways: motion.pull.sideways + sideways, tilt: leaning } };
}

/** The same console, seen the same way. Why: it then goes back in place by the shortest way round. */
function withoutFullTurns({ turn, pull, ...motion }: ConsoleMotion): ConsoleMotion {
  const fullTurns = Math.round(turn.sideways / FULL_TURN) * FULL_TURN;
  return {
    ...motion,
    turn: { ...turn, sideways: turn.sideways - fullTurns },
    pull: { ...pull, sideways: pull.sideways - fullTurns },
  };
}
