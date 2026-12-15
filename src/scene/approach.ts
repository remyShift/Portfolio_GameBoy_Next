const SPEED = 7;
// Less than a pixel for an angle or a scroll in screens.
const TOO_SMALL_TO_SEE = 0.0005;

/** The value to show after `elapsed` seconds for something that follows a target: fast at first, slow near it. */
export function approach(current: number, target: number, elapsed: number): number {
  const remaining = (current - target) * Math.exp(-elapsed * SPEED);
  return Math.abs(remaining) < TOO_SMALL_TO_SEE ? target : target + remaining;
}
