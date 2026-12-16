import { FURTHEST_MOVE_OF_A_TAP } from '@/scene/followDrag';
import type { Direction } from './seats';
import type { Stage } from './stages';
import type { Launch } from './turning';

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
  /** Returns how far the wheel turns with it since the last move, in turns and clockwise. */
  moveTo: (place: Place) => number;
  /** It has hardly moved yet. */
  isPressing: () => boolean;
  /** The way the wheel goes on when the hand lets go. */
  direction: () => Direction;
}

// Nearer to the center than this part of the radius, the slightest move would make the wheel turn a lot.
const NEAREST = 0.4;
// The part of the former moves that still counts after each new one.
const MEMORY = 0.6;
const RADIANS_IN_A_TURN = Math.PI + Math.PI;

/** A finger or a mouse that holds the wheel from this place on. */
export function createHand(start: Place, { center, radius }: SeenWheel): Hand {
  let last = start;
  let isPressing = true;
  let swing = 0;

  return {
    moveTo: (place) => {
      isPressing &&= Math.hypot(place.x - start.x, place.y - start.y) < FURTHEST_MOVE_OF_A_TAP;
      if (isPressing) return 0;

      const turned = turnBetween(arm(center, last), arm(center, place), radius * NEAREST);
      last = place;
      swing = swing * MEMORY + turned;
      return turned;
    },
    isPressing: () => isPressing,
    direction: () => (swing < 0 ? -1 : 1),
  };
}

export interface LettingGo {
  /** The phone needed the finger for something else. What it has turned still has to go on. */
  isTakenAway: boolean;
}

/** How the hand launches the wheel when it lets go of it, if it does. */
export function launchOf(hand: Hand, stage: Stage, { isTakenAway }: LettingGo): Launch | null {
  if (!hand.isPressing()) return { direction: hand.direction(), isThrown: true };
  return stage === 'still' && !isTakenAway ? { direction: 1, isThrown: false } : null;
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
