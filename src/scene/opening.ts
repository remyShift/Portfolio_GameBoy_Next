/** Something that opens in front of the visitor, from the moment it moves until it is back: `Thing` says what. */
export type Moving<Thing extends object> = Thing & {
  phase: 'opening' | 'open' | 'closing';
  /** From 0, in its place, to 1, open. */
  progress: number;
};

export type OpeningOf<Thing extends object> = { phase: 'shut' } | Moving<Thing>;

/** In seconds. */
export interface Pace {
  opening: number;
  closing: number;
}

export const SHUT = { phase: 'shut' } as const;

// Why: the seconds of the images add up to a hair less than the whole, and what opens would wait one more image.
const HAIR = 1e-9;

/** Only one thing at a time. */
export function startOpening<Thing extends object>(opening: OpeningOf<Thing>, thing: Thing): OpeningOf<Thing> {
  if (opening.phase !== 'shut') return opening;
  return { ...thing, phase: 'opening', progress: 0 };
}

export function startClosing<Thing extends object>(opening: OpeningOf<Thing>): OpeningOf<Thing> {
  if (opening.phase === 'shut' || opening.phase === 'closing') return opening;
  return { ...opening, phase: 'closing' };
}

/** Where the opening is `elapsed` seconds later. */
export function openingAfter<Thing extends object>(
  opening: OpeningOf<Thing>,
  elapsed: number,
  pace: Pace,
): OpeningOf<Thing> {
  if (opening.phase === 'shut') return opening;
  if (opening.phase === 'closing') {
    const progress = opening.progress - elapsed / pace.closing;
    return progress > HAIR ? { ...opening, progress } : SHUT;
  }
  const progress = opening.progress + elapsed / pace.opening;
  return progress < 1 - HAIR ? { ...opening, progress } : { ...opening, phase: 'open', progress: 1 };
}

/** How far a stage of the opening has gone, from 0 to 1, when it goes between two parts of the progress. */
export function partOf(progress: number, { from, to }: { from: number; to: number }): number {
  return Math.min(Math.max((progress - from) / (to - from), 0), 1);
}
