import type { Direction } from './buttons';

// A thumb that rests in the middle presses nothing.
const DEAD_ZONE = 0.08;

/** The thumb is placed from the middle of the D-pad, whose arms end at 0.5: x to the right, y down. */
export function directionUnder({ x, y }: { x: number; y: number }): Direction | null {
  if (Math.hypot(x, y) < DEAD_ZONE) return null;
  if (Math.abs(x) > Math.abs(y)) return x > 0 ? 'right' : 'left';
  return y > 0 ? 'down' : 'up';
}
