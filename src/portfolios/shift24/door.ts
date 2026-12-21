import type { ProjectId } from '@/content/facts';
import { openingAfter, type OpeningOf, type Pace, partOf } from '@/scene/opening';

/** The door of a fridge, from the moment it moves until it is shut on its product again. */
export type DoorOpening = OpeningOf<{ project: ProjectId }>;

// Seconds.
const PACE: Pace = { opening: 1.15, closing: 1.15 };
const AT_ONCE: Pace = { opening: 0.01, closing: 0.01 };

/** Where the door is `elapsed` seconds later. */
export function doorAfter(
  opening: DoorOpening,
  elapsed: number,
  { prefersLessMotion }: { prefersLessMotion: boolean },
): DoorOpening {
  return openingAfter(opening, elapsed, prefersLessMotion ? AT_ONCE : PACE);
}

/** How far each one has gone, from 0 to 1. */
export interface Stages {
  door: number;
  /** From its shelf to in front of the visitor. */
  product: number;
}

/** Between which parts of the progress each stage goes, as in the mock-up approved by Rémy. */
const STAGES: Record<keyof Stages, { from: number; to: number }> = {
  door: { from: 0, to: 0.6 },
  product: { from: 0.3, to: 1 },
};
const READABLE = 0.65;

export function stagesOf(opening: DoorOpening): Stages {
  const progress = opening.phase === 'shut' ? 0 : opening.progress;
  return { door: partOf(progress, STAGES.door), product: partOf(progress, STAGES.product) };
}

export function isReadable(opening: DoorOpening): boolean {
  return (opening.phase === 'opening' || opening.phase === 'open') && opening.progress > READABLE;
}
