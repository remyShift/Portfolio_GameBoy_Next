import { type Moving, springAfter } from '@/scene/spring';
import { type Floor, FLOORS } from './looks';
import { HALFWAY, spotAt } from './route';

/** What the visitor asks of the character. */
export interface Wish {
  /** Where to be in the building, in floors: whole in front of a door, and on the stairs in between. */
  position: number;
  prefersLessMotion: boolean;
}

export interface Character {
  /** The floor whose look they have on. */
  wears: Floor;
  position: number;
  isGoingUp: boolean;
  /** Like a card, in half turns: they face the right on the even ones, and the left on the odd ones. */
  turn: Moving;
  /** The half turn they are on their way to. */
  turnsTo: number;
  /** How far they have walked since they last stood. */
  walked: number;
}

export type Pose = 'standing' | 'striding' | 'passing' | 'ringing';

const STEPS = ['striding', 'passing'] as const;
// What a foot covers on the ground during one of the steps above.
const STEP_LENGTH = 52;
// Past this, the legs would only flicker.
const MOST_STEPS_PER_SECOND = 9;
// In floors per second, for the last steps to the door.
const WALKING_PACE = 0.22;
// The further behind the page, the faster: they cover about this share of the way in a second.
const CATCHING_UP = 2.2;
/** In floors. Why: a visitor who goes straight to a distant floor sees them arrive there, not the ten flights. */
const FURTHEST_BEHIND = 1;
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

/** At the door of a floor, turned to its bell. */
export function characterAt(floor: Floor): Character {
  const position = FLOORS.indexOf(floor);
  return { wears: floor, position, isGoingUp: true, turn: { position: 1, speed: 0 }, turnsTo: 1, walked: 0 };
}

/** The floor whose door is the closest. */
export function floorAt(position: number): Floor {
  return FLOORS[Math.round(position)] ?? FLOORS[0];
}

/** The floor whose door is right there, or none on the stairs. */
export function doorAt(position: number): Floor | null {
  return Number.isInteger(position) ? floorAt(position) : null;
}

/** The character `elapsed` seconds later. */
export function characterAfter(character: Character, wish: Wish, elapsed: number): Character {
  if (wish.prefersLessMotion) return characterAt(floorAt(wish.position));
  return turnAfter(walkAfter(character, wish, elapsed), elapsed);
}

function walkAfter(character: Character, wish: Wish, elapsed: number): Character {
  const start = clamp(character.position, wish.position - FURTHEST_BEHIND, wish.position + FURTHEST_BEHIND);
  const left = wish.position - start;
  if (left === 0) return { ...character, walked: 0 };

  const reach = Math.max(WALKING_PACE, Math.abs(left) * CATCHING_UP) * elapsed;
  const position = Math.abs(left) <= reach ? wish.position : start + Math.sign(left) * reach;
  const covered = Math.min(groundBetween(start, position), STEP_LENGTH * MOST_STEPS_PER_SECOND * elapsed);
  return { ...character, position, isGoingUp: left > 0, walked: character.walked + covered };
}

function groundBetween(position: number, other: number): number {
  const [from, to] = [spotAt(position), spotAt(other)];
  return Math.hypot(to.x - from.x, to.z - from.z);
}

function turnAfter(character: Character, elapsed: number): Character {
  const turnsTo = turnToShow(character);
  const turn = springAfter(character.turn, { target: turnsTo, stiffness: TURN_STIFFNESS }, elapsed);
  const isSeenFromTheEdge = Math.round(turn.position) !== Math.round(character.turn.position);
  return { ...character, turn, turnsTo, wears: isSeenFromTheEdge ? floorAt(character.position) : character.wears };
}

function turnToShow(character: Character): number {
  const { wears, position, turn, turnsTo } = character;
  if (isOdd(turnsTo) !== shouldFaceLeft(character)) return isOdd(turnsTo) ? turnsTo - 1 : turnsTo + 1;
  // Why: nobody sees the clothes change behind the edge of the paper. A whole turn brings them back on the same side.
  const willShowTheEdge = Math.round(turn.position) !== turnsTo;
  return wears === floorAt(position) || willShowTheEdge ? turnsTo : turnsTo + FULL_TURN;
}

/** The bell is on their left, the first flight goes up to the right, and the second one comes back to the left. */
function shouldFaceLeft({ position, isGoingUp }: Character): boolean {
  const climbed = position - Math.floor(position);
  if (climbed === 0) return true;
  const isOnTheSecondFlight = climbed >= HALFWAY;
  return isOnTheSecondFlight === isGoingUp;
}

export function foldOf({ turn: { position } }: Character): Fold {
  const halfTurns = Math.round(position);
  return { side: isOdd(halfTurns) ? 'left' : 'right', angle: (position - halfTurns) * Math.PI };
}

function isOdd(halfTurns: number): boolean {
  return halfTurns % FULL_TURN !== 0;
}

/** Nothing moves until the visitor asks for something else: the scene can stop drawing. */
export function isAtRest(character: Character, wish: Wish): boolean {
  const { position, prefersLessMotion } = wish;
  const isArrived = character.position === (prefersLessMotion ? FLOORS.indexOf(floorAt(position)) : position);
  return isArrived && character.walked === 0 && isTurned(character);
}

/** Whether they stand in front of the door of a floor, ready to ring. */
export function isAtDoor(character: Character, floor: Floor): boolean {
  return character.position === FLOORS.indexOf(floor) && isTurned(character);
}

function isTurned(character: Character): boolean {
  const { turn, turnsTo, wears, position } = character;
  return turn.position === turnsTo && turnsTo === turnToShow(character) && wears === floorAt(position);
}

export function poseOf(character: Character, { isRinging } = { isRinging: false }): Pose {
  if (character.walked === 0) return isRinging ? 'ringing' : 'standing';
  return STEPS[Math.floor(stepsMadeBy(character)) % STEPS.length] ?? 'standing';
}

/** How many steps since they last stood, 1.5 being halfway through the second one. */
export function stepsMadeBy({ walked }: Character): number {
  return walked / STEP_LENGTH;
}

function clamp(value: number, lowest: number, highest: number): number {
  return Math.min(Math.max(value, lowest), highest);
}
