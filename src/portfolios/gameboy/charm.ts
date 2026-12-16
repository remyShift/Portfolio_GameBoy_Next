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

export interface Charm {
  /** From the hook to the charm, one unit long. */
  direction: Vector;
  /** In units per second. */
  speed: Vector;
  hook: Hook;
}

// In units of the model, where the console is four wide: how far its weight is from the hook.
const LENGTH = 1.7;
// Chosen by eye, for a light thing that swings about twice per second and calms down in three.
const GRAVITY = 260;
const AIR_RESISTANCE = 2.8;
// The part of each move of its hook that the charm makes at once. Why: a lid opened by a flick of the page would whirl it.
const CARRIED = 0.4;
// More than any screen draws: the swing is the same whatever the screen, and it stays stable.
const STEPS_PER_SECOND = 240;
const TOO_CLOSE_TO_SEE = 0.004;
const TOO_SLOW_TO_SEE = 0.06;

const DOWN: Vector = { x: 0, y: -1, z: 0 };

const STILL: Vector = { x: 0, y: 0, z: 0 };

/** The charm at rest. */
export function hangCharm(hook: Hook): Charm {
  return { direction: outOfTheSide(DOWN, hook.outwards), speed: STILL, hook };
}

/** The charm `elapsed` seconds later, once its hook has moved there. It is heavy: it follows late, then swings. */
export function swingCharm(charm: Charm, hook: Hook, elapsed: number): Charm {
  if (elapsed === Infinity) return hangCharm(hook);
  if (elapsed === 0) return charm;

  const stepCount = Math.ceil(elapsed * STEPS_PER_SECOND);
  const move = scale(add(hook.at, scale(charm.hook.at, -1)), 1 / stepCount);
  const swung = Array.from({ length: stepCount }).reduce<Charm>((before) => {
    const at = add(before.hook.at, move);
    return stepOf(before, { ...hook, at }, elapsed / stepCount);
  }, charm);

  const atRest = hangCharm(hook);
  const distance = length(add(swung.direction, scale(atRest.direction, -1)));
  const isThere = distance < TOO_CLOSE_TO_SEE && length(swung.speed) < TOO_SLOW_TO_SEE;
  return isThere ? atRest : { ...swung, hook };
}

/** Nothing moves it any more: the scene can stop drawing. */
export function isCharmStill({ speed }: Charm): boolean {
  return length(speed) === 0;
}

function stepOf({ direction, speed, hook: before }: Charm, hook: Hook, seconds: number): Charm {
  const carried = scale(add(hook.at, scale(before.at, -1)), CARRIED);
  const weightAt = add(add(before.at, carried), scale(direction, LENGTH));
  const falling = scale(add(speed, scale(DOWN, GRAVITY * seconds)), Math.exp(-AIR_RESISTANCE * seconds));
  const pulledTo = add(weightAt, scale(falling, seconds));
  // Why: the chain never gets longer. What it holds back is what makes the charm swing.
  const held = outOfTheSide(normalize(add(pulledTo, scale(hook.at, -1))), hook.outwards);
  const moved = add(add(hook.at, scale(held, LENGTH)), scale(weightAt, -1));
  return { direction: held, speed: scale(moved, 1 / seconds), hook };
}

/** The direction closest to this one that does not go through the side of the console. */
function outOfTheSide(direction: Vector, outwards: Vector): Vector {
  const depth = Math.min(dot(direction, outwards), 0);
  return normalize(add(direction, scale(outwards, -depth)));
}

function add(one: Vector, other: Vector): Vector {
  return { x: one.x + other.x, y: one.y + other.y, z: one.z + other.z };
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
