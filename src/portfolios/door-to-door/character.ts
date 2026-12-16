import type { Steering } from '@/scene/followArrows';
import { type Moving, springAfter } from '@/scene/spring';
import type { Floor } from './looks';

/** What the visitor asks of the character. */
export interface Wish {
  floor: Floor;
  steering: Steering;
  prefersLessMotion: boolean;
}

export interface Character {
  /** The floor whose look they have on. */
  wears: Floor;
  /** Like a card, in half turns: they face the right on the even ones, and the left on the odd ones. */
  turn: Moving;
  /** The half turn they are on their way to. */
  turnsTo: number;
  /** Along the landing, from its middle, in the units of the figure. */
  place: number;
  /** How far they have walked since they last stood. */
  walked: number;
  /** For how many more seconds they hold a finger on the bell. */
  ringsFor: number;
}

export type Pose = 'standing' | 'striding' | 'passing' | 'ringing';

const STEPS = ['striding', 'passing'] as const;
// What a foot covers on the ground during one of the steps above.
const STEP_LENGTH = 52;
const STEPS_PER_SECOND = 5;
/** How far they can walk on each side of the middle of the landing. */
export const LANDING_END = 480;
const SECONDS_ON_THE_BELL = 0.7;
// In half turns, as everything about how the character is turned.
const FULL_TURN = 2;
// A half turn takes about a third of a second.
const TURN_STIFFNESS = 13;

/** A sheet of paper seen from the front: which way the character faces, and how far it is turned from there. */
export interface Fold {
  side: 'left' | 'right';
  /** In radians, up to a quarter of a turn each way, where only the edge of the paper shows. */
  angle: number;
}

export function characterOn(floor: Floor): Character {
  return { wears: floor, turn: { position: 0, speed: 0 }, turnsTo: 0, place: 0, walked: 0, ringsFor: 0 };
}

/** The character `elapsed` seconds later. */
export function characterAfter(character: Character, wish: Wish, elapsed: number): Character {
  return walkAfter(turnAfter(character, wish, elapsed), wish, elapsed);
}

function walkAfter(character: Character, { steering }: Wish, elapsed: number): Character {
  const pace = STEP_LENGTH * STEPS_PER_SECOND;
  const place = clampToLanding(character.place + steering * pace * elapsed);
  const covered = Math.abs(place - character.place);
  if (covered === 0) return { ...character, walked: 0, ringsFor: Math.max(character.ringsFor - elapsed, 0) };
  return { ...character, place, walked: character.walked + covered, ringsFor: 0 };
}

function turnAfter(character: Character, wish: Wish, elapsed: number): Character {
  const turnsTo = turnToShow(character, wish);
  const delay = wish.prefersLessMotion ? Infinity : elapsed;
  const turn = springAfter(character.turn, { target: turnsTo, stiffness: TURN_STIFFNESS }, delay);
  const isSeenFromTheEdge = Math.round(turn.position) !== Math.round(character.turn.position);
  return { ...character, turn, turnsTo, wears: isSeenFromTheEdge ? wish.floor : character.wears };
}

function turnToShow({ wears, turn, turnsTo }: Character, { floor, steering }: Wish): number {
  const isFacingLeft = isOdd(turnsTo);
  if (steering < 0 && !isFacingLeft) return turnsTo + 1;
  if (steering > 0 && isFacingLeft) return turnsTo - 1;
  // Why: nobody sees the clothes change behind the edge of the paper. A whole turn brings them back on the same side.
  const willShowTheEdge = Math.round(turn.position) !== turnsTo;
  return wears === floor || willShowTheEdge ? turnsTo : turnsTo + FULL_TURN;
}

export function foldOf({ turn: { position } }: Character): Fold {
  const halfTurns = Math.round(position);
  return { side: isOdd(halfTurns) ? 'left' : 'right', angle: (position - halfTurns) * Math.PI };
}

function isOdd(halfTurns: number): boolean {
  return halfTurns % FULL_TURN !== 0;
}

export function ringBell(character: Character): Character {
  return { ...character, ringsFor: SECONDS_ON_THE_BELL };
}

/** Nothing moves until the visitor asks for something else: the scene can stop drawing. */
export function isAtRest(character: Character, wish: Wish): boolean {
  const { turn, turnsTo, wears, place, walked, ringsFor } = character;
  const isTurned = turn.position === turnsTo && turnsTo === turnToShow(character, wish) && wears === wish.floor;
  const isArrived = walked === 0 && clampToLanding(place + wish.steering) === place;
  return isTurned && isArrived && ringsFor === 0;
}

export function poseOf(character: Character): Pose {
  if (character.walked === 0) return character.ringsFor > 0 ? 'ringing' : 'standing';
  return STEPS[Math.floor(stepsMadeBy(character)) % STEPS.length] ?? 'standing';
}

/** How many steps since they last stood, 1.5 being halfway through the second one. */
export function stepsMadeBy({ walked }: Character): number {
  return walked / STEP_LENGTH;
}

function clampToLanding(place: number): number {
  return Math.min(Math.max(place, -LANDING_END), LANDING_END);
}
