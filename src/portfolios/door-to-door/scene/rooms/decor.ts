import type { Sketch } from '../building/sketch';
import type { Mark } from '../drawing/marks';

/**
 * Where a piece stands in the room: from the middle of its door, over its ground, and behind the wall when z is
 * negative.
 */
interface Place {
  x?: number;
  y?: number;
  z?: number;
  /** In radians, as a picture that hangs askew. */
  turn?: number;
  /** Smaller than the character, for what is further away than the room is deep. */
  scale?: number;
}

/** Something with a volume, drawn with the pen. */
interface Thing extends Place {
  sketch: Sketch;
}

/** Someone, or what they hold, cut out of paper like the character. They are drawn facing the right. */
interface Cutting extends Place {
  marks: Mark[];
  facesLeft?: boolean;
}

/** What is behind a door, from the first thing drawn to the last. Each piece costs the screen one or two drawings. */
export type Decor = readonly (Thing | Cutting)[];
