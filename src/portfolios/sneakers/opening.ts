import { liftAbove, type MovingPile, pileAfter, putBack, settledPile, takeOut } from './fall';
import { type BoxInThePile, PILE } from './pile';

/** A box taken out of the pile to be opened, from the moment it moves until it is back. */
export interface BoxOpening {
  phase: 'opening' | 'open' | 'closing';
  box: BoxInThePile;
  /** From 0, in the pile, to 1, open in front of the camera. */
  progress: number;
}

export type Opening = { phase: 'shut' } | BoxOpening;

export const SHUT: Opening = { phase: 'shut' };

// Seconds.
const OPENING = 2.7;
const CLOSING = 1.7;
const WITH_LESS_MOTION = 0.5;
// Why: the seconds of the images add up to a hair less than the whole, and the box would wait one more image.
const HAIR = 1e-9;

/** Only one box at a time. */
export function startOpening(opening: Opening, box: BoxInThePile): Opening {
  if (opening.phase !== 'shut') return opening;
  return { phase: 'opening', box, progress: 0 };
}

export function startClosing(opening: Opening): Opening {
  if (opening.phase === 'shut' || opening.phase === 'closing') return opening;
  return { ...opening, phase: 'closing' };
}

/** Where the opening is `elapsed` seconds later. */
export function openingAfter(
  opening: Opening,
  elapsed: number,
  { prefersLessMotion }: { prefersLessMotion: boolean },
): Opening {
  if (opening.phase === 'shut') return opening;
  if (opening.phase === 'closing') {
    const progress = opening.progress - elapsed / (prefersLessMotion ? WITH_LESS_MOTION : CLOSING);
    return progress > HAIR ? { ...opening, progress } : SHUT;
  }
  const progress = opening.progress + elapsed / (prefersLessMotion ? WITH_LESS_MOTION : OPENING);
  return progress < 1 - HAIR ? { ...opening, progress } : { ...opening, phase: 'open', progress: 1 };
}

/** How far each stage of the opening has gone, from 0 to 1. They overlap a little, as a hand would do them. */
export interface Stages {
  /** Out of the pile, along the way it faces. */
  slide: number;
  /** From beside the pile to in front of the camera. */
  forward: number;
  /** The pile goes aside, to leave the screen to the box and its story. */
  aside: number;
  lid: number;
  tissue: number;
  /** The object, out of the tissue paper. */
  rise: number;
}

/** Between which parts of the progress each stage goes, as in the mock-up approved by Rémy. */
const STAGES: Record<keyof Stages, { from: number; to: number }> = {
  slide: { from: 0, to: 0.3 },
  forward: { from: 0.2, to: 0.6 },
  aside: { from: 0.26, to: 0.6 },
  lid: { from: 0.48, to: 0.74 },
  tissue: { from: 0.56, to: 0.78 },
  rise: { from: 0.78, to: 1 },
};
// The story comes once the box is halfway to the camera.
const READABLE = 0.5;

export function stagesOf(opening: Opening): Stages {
  const progress = opening.phase === 'shut' ? 0 : opening.progress;
  const partOf = ({ from, to }: { from: number; to: number }) =>
    Math.min(Math.max((progress - from) / (to - from), 0), 1);
  return {
    slide: partOf(STAGES.slide),
    forward: partOf(STAGES.forward),
    aside: partOf(STAGES.aside),
    lid: partOf(STAGES.lid),
    tissue: partOf(STAGES.tissue),
    rise: partOf(STAGES.rise),
  };
}

export function isReadable(opening: Opening): boolean {
  return (opening.phase === 'opening' || opening.phase === 'open') && opening.progress > READABLE;
}

// Why: by then the box has slid out from under those above it.
const OUT_OF_THE_PILE = 0.2;

/** The pile `elapsed` seconds later, with a box taken out of it, or put back. */
export function pileDuring(
  pile: MovingPile,
  opening: Opening,
  { elapsed, prefersLessMotion }: { elapsed: number; prefersLessMotion: boolean },
): MovingPile {
  if (prefersLessMotion) return settledPile(arranged(pile, opening));
  const moving = arranged(pile, opening);
  const lifted =
    opening.phase === 'closing' && isOut(pile, opening.box) ? liftAbove(moving, opening.box, elapsed) : moving;
  return pileAfter(lifted, elapsed);
}

/** Takes the box out once it is out from under the others, and puts it back once it is shut. */
function arranged(pile: MovingPile, opening: Opening): MovingPile {
  if (opening.phase === 'shut') {
    const out = PILE.find((box) => isOut(pile, box));
    return out ? putBack(pile, out) : pile;
  }
  const { phase, box, progress } = opening;
  const isLeaving = phase !== 'closing' && progress > OUT_OF_THE_PILE && !isOut(pile, box);
  return isLeaving ? takeOut(pile, box) : pile;
}

function isOut(pile: MovingPile, box: BoxInThePile): boolean {
  return pile[PILE.indexOf(box)]?.isOut ?? false;
}
