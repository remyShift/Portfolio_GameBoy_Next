import type { Floor } from './looks';

/** How far open each door is, up to 1 for one that is wide open. Those that are closed are not there. */
export type Doors = ReadonlyMap<Floor, number>;

/** A door that the character is visiting. */
interface VisitedDoor {
  floor: Floor;
  opening: number;
}

export const CLOSED_DOORS: Doors = new Map();

// How much of the way a door closes in a second.
const CLOSING_PACE = 2.5;

/** The doors `elapsed` seconds later. All of them close, but for the one that is visited. */
export function doorsAfter(doors: Doors, visited: VisitedDoor | null, elapsed: number): Doors {
  const openings = new Map([...doors].map(([floor, opening]) => [floor, opening - CLOSING_PACE * elapsed]));
  if (visited) openings.set(visited.floor, visited.opening);
  return new Map([...openings].filter(([, opening]) => opening > 0));
}
