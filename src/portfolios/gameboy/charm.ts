export interface Vector {
  x: number;
  y: number;
  z: number;
}

/** Where the charm hangs from, on the side of the console. */
export interface Hook {
  at: Vector;
  /** Away from the side of the console, one unit long. */
  outwards: Vector;
}

interface Joint {
  at: Vector;
  /** In units per second. */
  speed: Vector;
}

export interface Charm {
  hook: Hook;
  /** Down the chain, from the end of its first link to the middle of what it carries. */
  joints: readonly Joint[];
}

export const LINK_COUNT = 8;
// In units of the model, where the console is four wide: down to the middle of what the chain carries.
const LENGTH = 1.71;
export const LINK_LENGTH = LENGTH / LINK_COUNT;

// Chosen by eye, for a light thing that swings a little less than twice per second and calms down in three.
const GRAVITY = 190;
const AIR_RESISTANCE = 2.8;
// How heavy the end of the chain is, next to one of its links. Heavier, it keeps the chain straight. Lighter, it whips.
const WEIGHT_OF_THE_END = 4;
// The part of each move of its hook that the charm makes at once. Why: a lid opened by a flick of the page would whirl it.
const CARRIED = 0.3;
// More than any screen draws: the swing is the same whatever the screen, and it stays stable.
const STEPS_PER_SECOND = 240;
// How many times the links share what pulls on them, at each step. The more, the better the end holds back the top.
const ROUNDS = 12;
const TOO_CLOSE_TO_SEE = 0.005;
const TOO_SLOW_TO_SEE = 0.06;

const DOWN: Vector = { x: 0, y: -1, z: 0 };
const STILL: Vector = { x: 0, y: 0, z: 0 };

/** The charm at rest. */
export function hangCharm(hook: Hook): Charm {
  const direction = normalize(outOfTheSide(DOWN, hook.outwards));
  const joints = Array.from({ length: LINK_COUNT }, (_, index) => ({
    at: add(hook.at, scale(direction, (index + 1) * LINK_LENGTH)),
    speed: STILL,
  }));
  return { hook, joints };
}

/** The charm `elapsed` seconds later, once its hook has moved there. It follows late, link after link, then swings. */
export function swingCharm(charm: Charm, hook: Hook, elapsed: number): Charm {
  if (elapsed === Infinity) return hangCharm(hook);
  if (elapsed === 0) return charm;

  const stepCount = Math.max(Math.round(elapsed * STEPS_PER_SECOND), 1);
  const move = scale(subtract(hook.at, charm.hook.at), 1 / stepCount);
  const swung = Array.from({ length: stepCount }).reduce<Charm>(
    (before) => stepOf(before, { ...hook, at: add(before.hook.at, move) }, elapsed / stepCount),
    charm,
  );

  const atRest = hangCharm(hook);
  const isThere = swung.joints.every(({ at, speed }, index) => {
    const goal = atRest.joints[index]?.at ?? at;
    return length(subtract(at, goal)) < TOO_CLOSE_TO_SEE && length(speed) < TOO_SLOW_TO_SEE;
  });
  return isThere ? atRest : { ...swung, hook };
}

/** Nothing moves it any more: the scene can stop drawing. */
export function isCharmStill({ joints }: Charm): boolean {
  return joints.every(({ speed }) => length(speed) === 0);
}

/** Where each link points, down the chain, one unit long. */
export function linksOf({ hook, joints }: Charm): Vector[] {
  return joints.map(({ at }, index) => normalize(subtract(at, joints[index - 1]?.at ?? hook.at)));
}

function stepOf({ hook: before, joints }: Charm, hook: Hook, seconds: number): Charm {
  const carried = scale(subtract(hook.at, before.at), CARRIED);
  const starts = joints.map(({ at }) => add(at, carried));
  const pulledTo = joints.map(({ speed }, index) => {
    const falling = scale(add(speed, scale(DOWN, GRAVITY * seconds)), Math.exp(-AIR_RESISTANCE * seconds));
    return add(starts[index] ?? hook.at, scale(falling, seconds));
  });

  return {
    hook,
    joints: heldTogether(pulledTo, hook).map((at, index) => ({
      at,
      speed: scale(subtract(at, starts[index] ?? at), 1 / seconds),
    })),
  };
}

/** Why: a link never gets longer. What it holds back is what makes the charm swing. */
function heldTogether(places: Vector[], hook: Hook): Vector[] {
  const shared = Array.from({ length: ROUNDS }).reduce<Vector[]>(
    (held) => heldOnce(held, hook, shareOfTheMove),
    places,
  );
  return heldOnce(shared, hook, () => 1);
}

/** Every link back to its length, from the top down. Its lower end makes this share of the move, the upper one the rest. */
function heldOnce(places: Vector[], hook: Hook, shareOf: (index: number) => number): Vector[] {
  const held = [...places];
  for (const [index, place] of places.entries()) {
    const above = held[index - 1];
    const link = subtract(place, above ?? hook.at);
    const excess = scale(normalize(link), length(link) - LINK_LENGTH);
    const share = above ? shareOf(index) : 1;
    if (above) held[index - 1] = add(above, scale(excess, 1 - share));
    held[index] = outOfThePlane(subtract(place, scale(excess, share)), hook);
  }
  return held;
}

/** The heavier the lower end of a link, the less it moves. */
function shareOfTheMove(index: number): number {
  return 1 / (1 + (index === LINK_COUNT - 1 ? WEIGHT_OF_THE_END : 1));
}

function outOfThePlane(place: Vector, { at, outwards }: Hook): Vector {
  return add(at, outOfTheSide(subtract(place, at), outwards));
}

/** The closest to this vector that does not go through the side of the console. */
function outOfTheSide(vector: Vector, outwards: Vector): Vector {
  return add(vector, scale(outwards, -Math.min(dot(vector, outwards), 0)));
}

function add(one: Vector, other: Vector): Vector {
  return { x: one.x + other.x, y: one.y + other.y, z: one.z + other.z };
}

function subtract(one: Vector, other: Vector): Vector {
  return { x: one.x - other.x, y: one.y - other.y, z: one.z - other.z };
}

function scale({ x, y, z }: Vector, factor: number): Vector {
  return { x: x * factor, y: y * factor, z: z * factor };
}

function dot(one: Vector, other: Vector): number {
  return one.x * other.x + one.y * other.y + one.z * other.z;
}

function normalize(vector: Vector): Vector {
  return scale(vector, 1 / length(vector));
}

function length({ x, y, z }: Vector): number {
  return Math.hypot(x, y, z);
}
