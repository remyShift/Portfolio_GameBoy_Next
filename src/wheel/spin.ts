// In seconds. Less is over before it is fun, more keeps a visitor in a hurry waiting.
export const SHORTEST_SPIN = 2;
export const LONGEST_SPIN = 3;
// The part of these seconds that is left to chance, so that the same launch never looks the same twice.
const LUCK = 0.4;

/** In turns per second. A wheel launched more slowly than this still goes this fast, or it would hardly spin. */
export const SLOWEST = 0.5;
/** Faster than this, the eye only sees a blur. */
export const FASTEST = 4;

export interface Launch {
  /** In turns per second, clockwise. */
  speed: number;
  /** A finger has already given it this speed. */
  isThrown: boolean;
}

/** A finger that only presses, or the keyboard. */
export const PRESS: Launch = { speed: 1.8, isThrown: false };

export interface Spin {
  /** Clockwise. */
  turns: number;
  seconds: number;
  isThrown: boolean;
}

// As a part of the speed at the launch: the same friction slows the wheel down all along.
const AVERAGE_SPEED = 0.5;

/** How the wheel spins when nothing but friction stops it. `chance` goes from 0 up to 1. */
export function spinFor({ speed, isThrown }: Launch, chance: number): Spin {
  const followed = Math.min(Math.max(Math.abs(speed), SLOWEST), FASTEST);
  const strength = (followed - SLOWEST) / (FASTEST - SLOWEST);
  const seconds = SHORTEST_SPIN + (LONGEST_SPIN - SHORTEST_SPIN - LUCK) * strength + LUCK * chance;
  const turns = followed * AVERAGE_SPEED * seconds;
  return { turns: speed < 0 ? -turns : turns, seconds, isThrown };
}

// The part of the spin during which a hand still pushes the wheel.
const PUSH = 0.12;

/** How far the wheel has turned clockwise since it was launched, in turns. */
export function spinAt(since: number, { turns, seconds, isThrown }: Spin): number {
  if (since >= seconds) return turns;
  return turns * partTurnedAt(since / seconds, isThrown ? 0 : PUSH);
}

/** Pushed faster and faster, then slowed down by the same friction all along, as a real wheel is. */
function partTurnedAt(moment: number, push: number): number {
  if (moment < push) return (moment * moment) / push;
  const left = 1 - moment;
  return 1 - (left * left) / (1 - push);
}
