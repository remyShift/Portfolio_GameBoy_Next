export const SPIN_SECONDS = 1.5;

// The part of the spin during which a hand still pushes the wheel.
const PUSH = 0.12;

export interface Spin {
  /** How far the wheel has turned clockwise when it is launched, in turns. */
  from: number;
  /** And when it stops. */
  to: number;
  /** A finger has already given it its speed. */
  isThrown: boolean;
}

/** How far the wheel has turned clockwise, in turns. */
export function spinAt(seconds: number, { from, to, isThrown }: Spin): number {
  if (seconds >= SPIN_SECONDS) return to;
  return from + (to - from) * partTurnedAt(seconds / SPIN_SECONDS, isThrown ? 0 : PUSH);
}

/** Pushed faster and faster, then slowed down by the same friction all along, as a real wheel is. */
function partTurnedAt(moment: number, push: number): number {
  if (moment < push) return (moment * moment) / push;
  const left = 1 - moment;
  return 1 - (left * left) / (1 - push);
}
