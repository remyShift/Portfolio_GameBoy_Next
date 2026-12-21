import { BOX_HEIGHT, type BoxInThePile, PILE, restingHeightOf } from './pile';

/** A box of the pile as it falls, bounces and is crushed. Lengths in the units of the scene, times in seconds. */
export interface MovingBox {
  /** Of its bottom, above the floor. */
  height: number;
  /** Upwards. */
  speed: number;
  /** How much shorter it is, crushed, as a part of its height. Below 0 it is taller. */
  squash: number;
  squashSpeed: number;
  /** Sideways, in radians: a box that lands hard rocks a little. */
  tilt: number;
  tiltSpeed: number;
  /** Taken out of the pile, to be opened: it holds nothing up, and the scene moves it. */
  isOut: boolean;
  /** Lifted to let a box back in under it: it does not fall. */
  isHeld: boolean;
}

/** From the top of the pile, as `PILE`. */
export type MovingPile = readonly MovingBox[];

const GRAVITY = 34;
// Why: a longer step would make the springs of the squash and the tilt swing more and more, and never rest.
const STEPS_BY_SECOND = 120;
const LONGEST_STEP = 1 / STEPS_BY_SECOND;
// The bottom box starts the highest above its place, and each one above it a little higher.
const DROP = 7;
const DROP_BY_BOX = 2.6;
// What is left of the speed of a box that bounces, and the slowest landing that bounces at all.
const BOUNCE = 0.2;
const SLOWEST_BOUNCE = 2.4;
// Below that speed, a box lands without a shake.
const SLOWEST_SHAKE = 1.2;
const STILL = { height: 0, speed: 0, squash: 0, squashSpeed: 0, tilt: 0, tiltSpeed: 0, isOut: false, isHeld: false };
// How far the boxes above rise to let a box back in, before they fall onto it, and how fast. Each one rises a little more
// than the one under it.
const ROOM_TO_COME_BACK = 0.42;
const ROOM_BY_BOX = 0.07;
const LIFTING = 11;

export function restingPile(): MovingPile {
  return PILE.map((project) => ({ ...STILL, height: restingHeightOf(project) }));
}

/** When the page opens, the boxes fall onto each other, the bottom one first. */
export function arrivingPile(): MovingPile {
  return PILE.map((project, index) => ({
    ...STILL,
    height: restingHeightOf(project) + DROP + (PILE.length - index) * DROP_BY_BOX,
  }));
}

/** The boxes above it fall into its place. */
export function takeOut(pile: MovingPile, project: BoxInThePile): MovingPile {
  const index = PILE.indexOf(project);
  return pile.map((box, other) => (other === index ? { ...STILL, height: box.height, isOut: true } : box));
}

/** The boxes above a box that is out rise, a little more at each image, to make room for it under them. */
export function liftAbove(pile: MovingPile, project: BoxInThePile, elapsed: number): MovingPile {
  const index = PILE.indexOf(project);
  return pile.map((box, other) => {
    if (other >= index) return box;
    const room = restingHeightOf(PILE[other]!) + ROOM_TO_COME_BACK + (index - other) * ROOM_BY_BOX;
    const height = room + (box.height - room) * Math.exp(-LIFTING * elapsed);
    return { ...box, height, speed: 0, isHeld: true };
  });
}

/** The boxes above it rise to let it in, then fall back onto it. */
export function putBack(pile: MovingPile, project: BoxInThePile): MovingPile {
  const index = PILE.indexOf(project);
  return pile.map((box, other) => {
    if (other === index) return { ...STILL, height: restingHeightOf(project) };
    if (other > index) return box;
    const height = Math.max(box.height, restingHeightOf(PILE[other]!) + ROOM_TO_COME_BACK);
    return { ...box, height, isHeld: false };
  });
}

/** Every box at once where it would land, for who prefers less motion. */
export function settledPile(pile: MovingPile): MovingPile {
  const settled = [...pile];
  for (let index = settled.length - 1; index >= 0; index -= 1)
    if (!settled[index]!.isOut) settled[index] = { ...STILL, height: supportOf(settled, index) };
  return settled;
}

/** Where the box above it can rest: lower when it is crushed. */
export function topOf({ height, squash }: MovingBox): number {
  return height + BOX_HEIGHT * (1 - Math.max(squash, 0));
}

export function isPileAtRest(pile: MovingPile): boolean {
  return pile.every((box, index) => {
    if (box.isOut) return true;
    if (box.isHeld) return false;
    const { speed, squash, squashSpeed, tilt, tiltSpeed } = box;
    const isStill = [speed, squash, squashSpeed, tilt, tiltSpeed].every((value) => value === 0);
    return isStill && box.height === supportOf(pile, index);
  });
}

/** Where the boxes are `elapsed` seconds later. */
export function pileAfter(pile: MovingPile, elapsed: number): MovingPile {
  const steps = Math.ceil(elapsed / LONGEST_STEP);
  let moved = pile;
  for (let step = 0; step < steps; step += 1) moved = stepOf(moved, elapsed / steps);
  return moved;
}

/** From the bottom of the pile, each box falls onto the one below, or onto the floor, and shakes those under it. */
function stepOf(pile: MovingPile, elapsed: number): MovingPile {
  let moved = [...pile];
  for (let index = moved.length - 1; index >= 0; index -= 1) {
    if (moved[index]!.isOut) continue;
    if (moved[index]!.isHeld) {
      moved[index] = sprung(moved[index]!, elapsed);
      continue;
    }
    const { box, landing } = fallen(moved[index]!, { support: supportOf(moved, index), elapsed });
    moved[index] = box;
    if (landing > SLOWEST_SHAKE) moved = shaken(moved, { index, landing });
    moved[index] = sprung(moved[index]!, elapsed);
  }
  return moved;
}

function supportOf(pile: MovingPile, index: number): number {
  const below = pile.slice(index + 1).find(({ isOut }) => !isOut);
  return below ? topOf(below) : 0;
}

interface Fallen {
  box: MovingBox;
  /** How fast it hit what is under it. 0 if it did not. */
  landing: number;
}

function fallen(box: MovingBox, { support, elapsed }: { support: number; elapsed: number }): Fallen {
  const falling = box.speed - GRAVITY * elapsed;
  const height = box.height + falling * elapsed;
  if (height > support) return { box: { ...box, height, speed: falling }, landing: 0 };

  const speed = -falling > SLOWEST_BOUNCE ? -falling * BOUNCE : 0;
  return { box: { ...box, height: support, speed }, landing: -falling };
}

// How hard a landing crushes the box, rocks it, and crushes those under it.
const CRUSH = 0.5;
const ROCK = 0.045;
const CRUSH_BELOW = 0.18;

/** The box that lands is crushed and rocks, one way or the other along the pile. Those under it give a little. */
function shaken(pile: MovingPile, { index, landing }: { index: number; landing: number }): MovingBox[] {
  const side = -((-1) ** index);
  return pile.map((box, other) => {
    if (other === index)
      return {
        ...box,
        squashSpeed: box.squashSpeed + landing * CRUSH,
        tiltSpeed: box.tiltSpeed + side * landing * ROCK,
      };
    if (other < index || box.isOut) return box;
    return { ...box, squashSpeed: box.squashSpeed + (landing * CRUSH_BELOW) / (other - index) };
  });
}

// Springs that swing a few times before they rest: a box of cardboard.
const SQUASH_SPRING = { stiffness: 420, damping: 17, most: 0.16, least: -0.12 };
const TILT_SPRING = { stiffness: 260, damping: 13, most: Infinity, least: -Infinity };
// Less than a pixel.
const TOO_SMALL_TO_SEE = 1e-4;
const TOO_SLOW_TO_SEE = 1e-3;

function sprung(box: MovingBox, elapsed: number): MovingBox {
  const [squash, squashSpeed] = springAfter([box.squash, box.squashSpeed], SQUASH_SPRING, elapsed);
  const [tilt, tiltSpeed] = springAfter([box.tilt, box.tiltSpeed], TILT_SPRING, elapsed);
  return { ...box, squash, squashSpeed, tilt, tiltSpeed };
}

type Spring = typeof SQUASH_SPRING;

function springAfter([position, speed]: [number, number], spring: Spring, elapsed: number): [number, number] {
  const { stiffness, damping, most, least } = spring;
  const nextSpeed = speed + (-position * stiffness - speed * damping) * elapsed;
  const next = Math.min(Math.max(position + nextSpeed * elapsed, least), most);
  const isStill = Math.abs(next) < TOO_SMALL_TO_SEE && Math.abs(nextSpeed) < TOO_SLOW_TO_SEE;
  return isStill ? [0, 0] : [next, nextSpeed];
}
