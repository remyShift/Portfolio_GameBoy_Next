import { DOORSTEP, STAIRS, STOREY, TURNING } from './plan';

/** A place in the building: along the wall, above the street, and in front of the wall. */
export interface Spot {
  x: number;
  y: number;
  z: number;
}

const TREAD = STAIRS.run / STAIRS.steps;
const RISE = TURNING.height / STAIRS.steps;
/** The turn back, halfway between two floors. */
export const HALFWAY = 0.5;
// A step is climbed over this much of the tread before it, so that nobody walks through its edge.
const STRIDE_UP = 0.6;

const middleOf = (one: number, other: number) => (one + other) * HALFWAY;
const TURN: Spot = {
  x: middleOf(TURNING.left, TURNING.right),
  y: TURNING.height,
  z: middleOf(STAIRS.frontLane, STAIRS.backLane),
};
const WAY_OUT: Spot[] = [
  { ...DOORSTEP, y: 0 },
  { x: STAIRS.left - TREAD, y: 0, z: STAIRS.frontLane },
  { x: TURNING.left, y: TURNING.height, z: STAIRS.frontLane },
  TURN,
];
const WAY_BACK: Spot[] = [
  TURN,
  { x: TURNING.left, y: TURNING.height, z: STAIRS.backLane },
  { x: STAIRS.left, y: STOREY, z: STAIRS.backLane },
  { ...DOORSTEP, y: STOREY },
];

/** Where the character is: in front of a door at a whole position, and on the stairs in between. */
export function spotAt(position: number): Spot {
  const floor = Math.floor(position);
  const climbed = position - floor;
  const ground = floor * STOREY;

  if (climbed <= HALFWAY) {
    const { x, z } = spotAlong(WAY_OUT, climbed / HALFWAY);
    return { x, y: ground + heightOnFlight(x - STAIRS.left), z };
  }
  const { x, z } = spotAlong(WAY_BACK, (climbed - HALFWAY) / HALFWAY);
  return { x, y: ground + TURNING.height + heightOnFlight(TURNING.left - x), z };
}

/** How high one is on a flight, this far from its foot. */
function heightOnFlight(distance: number): number {
  const steps = distance / TREAD + STRIDE_UP;
  const climbedSteps = Math.floor(steps) + Math.min((steps - Math.floor(steps)) / STRIDE_UP, 1);
  return RISE * Math.min(Math.max(climbedSteps, 0), STAIRS.steps);
}

function spotAlong(way: Spot[], share: number): Spot {
  const sections = way.slice(1).map((to, index) => {
    const from = way[index] ?? to;
    return { from, to, length: Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) };
  });
  let left = share * sections.reduce((total, { length }) => total + length, 0);

  for (const { from, to, length } of sections) {
    if (left <= length) return blend(from, to, left / length);
    left -= length;
  }
  return way.at(-1) ?? TURN;
}

function blend(from: Spot, to: Spot, share: number): Spot {
  const between = (start: number, end: number) => start + (end - start) * share;
  return { x: between(from.x, to.x), y: between(from.y, to.y), z: between(from.z, to.z) };
}
