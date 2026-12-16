import type { Floor } from './looks';
import type { Visit } from './visit';

type Door = Pick<Visit, 'opening' | 'closeness'>;

/** Those where something can still be seen: the others are closed, and the visitor is not close to them. */
export type Doors = ReadonlyMap<Floor, Door>;

/** A door that the character is visiting. */
interface VisitedDoor extends Door {
  floor: Floor;
}

export const CLOSED_DOORS: Doors = new Map();

// How much of the way a door closes, and the visitor steps back, in a second.
const CLOSING_PACE = 2.5;

/** The doors `elapsed` seconds later. All of them close, but for the one that is visited. */
export function doorsAfter(doors: Doors, visited: VisitedDoor | null, elapsed: number): Doors {
  const left = new Map([...doors].map(([floor, door]) => [floor, leftAfter(door, elapsed)]));
  if (visited) {
    const { floor, opening, closeness } = visited;
    // Why: who rings again at a slammed door is still close to it, and the view must not jump back.
    left.set(floor, { opening, closeness: Math.max(closeness, left.get(floor)?.closeness ?? 0) });
  }
  return new Map([...left].filter(([, { opening, closeness }]) => opening > 0 || closeness > 0));
}

function leftAfter({ opening, closeness }: Door, elapsed: number): Door {
  const lost = CLOSING_PACE * elapsed;
  return { opening: Math.max(opening - lost, 0), closeness: Math.max(closeness - lost, 0) };
}
