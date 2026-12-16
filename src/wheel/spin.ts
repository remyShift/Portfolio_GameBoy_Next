export const SPIN_SECONDS = 1.5;

const TURNS = 2;
// The part of the spin during which a hand still pushes the wheel.
const PUSH = 0.12;

interface Winner {
  /** Counted clockwise from the one at the top before the spin. */
  seat: number;
  seatCount: number;
}

/** How far the wheel has turned clockwise, in turns. */
export function spinAt(seconds: number, { seat, seatCount }: Winner): number {
  return (TURNS - seat / seatCount) * partTurnedAt(Math.min(seconds / SPIN_SECONDS, 1));
}

/** Pushed faster and faster, then slowed down by the same friction all along, as a real wheel is. */
function partTurnedAt(moment: number): number {
  if (moment < PUSH) return (moment * moment) / PUSH;
  const left = 1 - moment;
  return 1 - (left * left) / (1 - PUSH);
}
