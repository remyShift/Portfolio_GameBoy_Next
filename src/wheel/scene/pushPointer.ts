// How far from the top a peg touches the pointer, then lets it go, as parts of the gap between two pegs.
const TOUCHED = -0.12;
const LET_GO = 0.36;
const DEEPEST = 0.42;
// The higher, the sooner it falls back on the next peg.
const FALL = 24;

interface Turned {
  /** How far the wheel has turned clockwise. */
  turns: number;
  /** How far it had turned before. */
  turnsBefore: number;
  pegCount: number;
  elapsed: number;
}

/** The angle of the pointer: the peg that goes by pushes it aside, whichever way it goes, then it falls back. */
export function pushPointer(current: number, { turns, turnsBefore, pegCount, elapsed }: Turned): number {
  const direction = turns < turnsBefore ? -1 : 1;
  // Half a gap: at rest, the top is between two pegs.
  const gapsTurned = direction * turns * pegCount + 0.5;
  const offset = gapsTurned - Math.round(gapsTurned);
  const isTouched = offset > TOUCHED && offset < LET_GO;
  const pushed = isTouched ? (DEEPEST * (offset - TOUCHED)) / (LET_GO - TOUCHED) : 0;
  const fallen = current * Math.exp(-FALL * elapsed);
  return pushed > Math.abs(fallen) ? direction * pushed : fallen;
}
