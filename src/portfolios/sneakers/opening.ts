import {
  openingAfter as oneOpeningAfter,
  type OpeningOf,
  type Pace,
  partOf,
  startOpening as startOpeningOne,
} from '@/scene/opening';
import { liftAbove, type MovingPile, pileAfter, putBack, settledPile, takeOut } from './fall';
import { type BoxInThePile, PILE } from './pile';

/** A box taken out of the pile to be opened, from the moment it moves until it is back. */
export type Opening = OpeningOf<{ box: BoxInThePile }>;

// Seconds.
const PACE: Pace = { opening: 2.7, closing: 1.7 };
const WITH_LESS_MOTION: Pace = { opening: 0.5, closing: 0.5 };

/** Only one box at a time. */
export function startOpening(opening: Opening, box: BoxInThePile): Opening {
  return startOpeningOne(opening, { box });
}

/** Where the opening is `elapsed` seconds later. */
export function openingAfter(
  opening: Opening,
  elapsed: number,
  { prefersLessMotion }: { prefersLessMotion: boolean },
): Opening {
  return oneOpeningAfter(opening, elapsed, prefersLessMotion ? WITH_LESS_MOTION : PACE);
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
  return {
    slide: partOf(progress, STAGES.slide),
    forward: partOf(progress, STAGES.forward),
    aside: partOf(progress, STAGES.aside),
    lid: partOf(progress, STAGES.lid),
    tissue: partOf(progress, STAGES.tissue),
    rise: partOf(progress, STAGES.rise),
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
