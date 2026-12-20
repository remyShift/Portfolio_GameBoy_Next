/** Slow at the start and at the end, from 0 to 1. */
export function easeInOut(part: number): number {
  return part < 0.5 ? 4 * part ** 3 : 1 - (-2 * part + 2) ** 3 / 2;
}

/** Goes a little past 1 before it comes back to it, as what springs up. */
export function overshoot(part: number): number {
  return 1 + 2.2 * (part - 1) ** 3 + 1.2 * (part - 1) ** 2;
}
