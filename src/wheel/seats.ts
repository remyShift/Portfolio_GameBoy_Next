// Fewer than this, and the wheel looks like a pie cut in halves.
const FEWEST_SEATS = 5;

/** Who sits where around the wheel, from the top and clockwise. Everybody comes as often as the others. */
export function seatsFor<Name>(names: readonly Name[]): Name[] {
  const rounds = Math.ceil(FEWEST_SEATS / names.length);
  return Array.from({ length: rounds }, () => names).flat();
}

// Fewer than this, and the pointer ticks too seldom.
const FEWEST_PEGS = 20;

/** Every seat has the same pegs, so the pointer always rests between two of them. */
export function pegCountFor(seatCount: number): number {
  return seatCount * Math.ceil(FEWEST_PEGS / seatCount);
}
