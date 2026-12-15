export interface Moving {
  position: number;
  speed: number;
}

interface Pull {
  target: number;
  /** The higher, the sooner it arrives: it takes about four times one over this, in seconds. */
  stiffness: number;
}

// For an angle or a distance in screens: less than a pixel.
const TOO_CLOSE_TO_SEE = 0.0005;
const TOO_SLOW_TO_SEE = 0.005;

/** Where something is `elapsed` seconds later when a spring pulls it, just damped enough never to swing. */
export function springAfter({ position, speed }: Moving, { target, stiffness }: Pull, elapsed: number): Moving {
  if (elapsed === Infinity) return { position: target, speed: 0 };

  const distance = position - target;
  const momentum = speed + stiffness * distance;
  const fading = Math.exp(-stiffness * elapsed);
  const after = {
    position: target + (distance + momentum * elapsed) * fading,
    speed: (speed - stiffness * momentum * elapsed) * fading,
  };

  const isThere = Math.abs(after.position - target) < TOO_CLOSE_TO_SEE && Math.abs(after.speed) < TOO_SLOW_TO_SEE;
  return isThere ? { position: target, speed: 0 } : after;
}
