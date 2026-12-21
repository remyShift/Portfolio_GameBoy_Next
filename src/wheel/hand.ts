import { FURTHEST_MOVE_OF_A_TAP } from '@/scene/followDrag';
import { type Launch, PRESS } from './spin';
import type { Stage } from './stages';

/** On the screen, in pixels. */
export interface Place {
  x: number;
  y: number;
}

/** The wheel as it is seen on the screen. */
export interface SeenWheel {
  center: Place;
  radius: number;
}

export interface Hand {
  /** Returns how far the wheel turns with it since the last move, in turns and clockwise. Every moment is in milliseconds. */
  moveTo: (place: Place, at: number) => number;
  /** It has hardly moved yet. */
  isPressing: () => boolean;
  /** How fast the wheel turns under it at this moment, in turns per second and clockwise. */
  speedAt: (at: number) => number;
}

// Nearer to the center than this part of the radius, the slightest move would make the wheel turn a lot.
const NEAREST = 0.4;
const RADIANS_IN_A_TURN = Math.PI + Math.PI;

/** A finger or a mouse that holds the wheel from this place and this moment on. */
export function createHand(start: Place, { center, radius }: SeenWheel, since: number): Hand {
  const track = createTrack(since);
  let last = start;
  let isPressing = true;

  return {
    moveTo: (place, at) => {
      isPressing &&= Math.hypot(place.x - start.x, place.y - start.y) < FURTHEST_MOVE_OF_A_TAP;
      if (isPressing) return 0;

      const turned = turnBetween(arm(center, last), arm(center, place), radius * NEAREST);
      last = place;
      track.add(turned, at);
      return turned;
    },
    isPressing: () => isPressing,
    speedAt: track.speedAt,
  };
}

// In milliseconds. What the finger did before no longer counts when it lets go.
const MEMORY = 100;
// A mouse says nothing while it rests: a move that seems to last longer than this began with a rest.
const LONGEST_MOVE = 50;
// Two moves can come at the same moment.
const SHORTEST_MOVE = 8;
const MILLISECONDS = 1000;

/** The last moves of a hand, to know how fast it goes. */
function createTrack(since: number) {
  let last = since;
  let steps: { turned: number; from: number; to: number }[] = [];
  const recentAt = (at: number) => steps.filter(({ to }) => at - to < MEMORY);

  return {
    add: (turned: number, at: number) => {
      steps = [...recentAt(at), { turned, from: Math.max(last, at - LONGEST_MOVE), to: at }];
      last = at;
    },
    speedAt: (at: number): number => {
      const recent = recentAt(at);
      const turned = recent.reduce((total, step) => total + step.turned, 0);
      const elapsed = at - (recent[0]?.from ?? at);
      return (turned / Math.max(elapsed, SHORTEST_MOVE)) * MILLISECONDS;
    },
  };
}

// In turns per second. A slower hand puts the wheel down. Low enough for the wheel seen from close, where the same gesture
// turns it less.
const SLOWEST_THROW = 0.15;

interface Gesture {
  hand: Hand;
  /** When the hand lets go, in milliseconds. */
  at: number;
}

interface LettingGo {
  /** The phone needed the finger for something else. What it has turned still has to go on. */
  isTakenAway: boolean;
  isOnTheWheel: boolean;
}

/** How a gesture launches the wheel when it ends, if it does. */
export function launchOf({ hand, at }: Gesture, stage: Stage, { isTakenAway, isOnTheWheel }: LettingGo): Launch | null {
  if (hand.isPressing()) return stage === 'still' && isOnTheWheel && !isTakenAway ? PRESS : null;

  const speed = hand.speedAt(at);
  return Math.abs(speed) < SLOWEST_THROW ? null : { speed, isThrown: true };
}

function arm(center: Place, place: Place): Place {
  return { x: place.x - center.x, y: place.y - center.y };
}

function turnBetween(from: Place, to: Place, shortestArm: number): number {
  const across = from.x * to.y - from.y * to.x;
  const along = from.x * to.x + from.y * to.y;
  const turns = Math.atan2(across, along) / RADIANS_IN_A_TURN;
  return turns * Math.min(Math.hypot(from.x, from.y) / shortestArm, 1);
}
