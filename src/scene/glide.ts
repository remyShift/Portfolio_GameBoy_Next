import type { Moving } from './spring';

// The higher, the sooner it stops: it covers its speed divided by this.
const BRAKING = 2.2;
const TOO_SLOW_TO_SEE = 0.02;

/** Where something thrown is `elapsed` seconds later. It brakes harder when it would go further than its limit, on either side of 0. */
export function glideAfter({ position, speed }: Moving, limit: number, elapsed: number): Moving {
  const room = Math.max(limit - position * Math.sign(speed), 0);
  if (speed === 0 || room === 0) return { position, speed: 0 };

  const braking = Math.max(BRAKING, Math.abs(speed) / room);
  const left = speed * Math.exp(-braking * elapsed);
  return { position: position + (speed - left) / braking, speed: Math.abs(left) < TOO_SLOW_TO_SEE ? 0 : left };
}
