/** The glass of a fridge, that the visitor wipes to see inside. */
export interface Glass {
  /** How far a hand went on it, in widths of the glass. */
  wiped: number;
  /** For how long nobody touched it, in seconds. */
  untouched: number;
}

export const FOGGED: Glass = { wiped: 0, untouched: 0 };

const ENOUGH_TO_SEE = 1.55;
// Seconds.
const FOG_COMES_BACK = 5;
const ALL_FOGGED_AGAIN = 22;

export function wipe({ wiped }: Glass, distance: number): Glass {
  return { wiped: wiped + distance, untouched: 0 };
}

/** The glass `elapsed` seconds later. */
export function glassAfter(glass: Glass, elapsed: number): Glass {
  if (glass.wiped === 0) return glass;
  const untouched = glass.untouched + elapsed;
  return untouched > ALL_FOGGED_AGAIN ? FOGGED : { ...glass, untouched };
}

/** Whether what is behind can be seen. */
export function isClear({ wiped }: Glass): boolean {
  return wiped > ENOUGH_TO_SEE;
}

/** Whether the fog comes back on what was wiped. */
export function isFoggingUp({ wiped, untouched }: Glass): boolean {
  return wiped > 0 && untouched > FOG_COMES_BACK;
}
