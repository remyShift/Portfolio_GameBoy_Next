import { MathUtils } from 'three';
import type { Draw } from '../draw';
import type { Stage } from '../stages';
import { pushPointer } from './pushPointer';

/** What one image of the wheel shows. */
export interface Moment {
  stage: Stage;
  /** How far the wheel has turned clockwise. */
  turns: number;
  /** The angle of the pointer. */
  pointer: number;
  /** How close the camera is to the one at the top, from 0 to 1. */
  closeness: number;
  /** Since the beginning of the way in, in seconds. */
  entering: number;
  /** Nothing moves: the next image would be the same. */
  isAtRest: boolean;
}

export const STARTING_MOMENT: Moment = {
  stage: 'waiting',
  turns: 0,
  pointer: 0,
  closeness: 0,
  entering: 0,
  isAtRest: true,
};

const SECONDS_TO_COME_CLOSER = 0.9;
const FIRST_FRAME = 1 / 60;
const TOO_SMALL_TO_SEE = 0.001;
const MOVING_STAGES: Stage[] = ['spinning', 'entering'];

interface Passing {
  /** Since the image before. */
  elapsed: number;
  pegCount: number;
}

/** The next image: lets the draw go on, and what follows the wheel with it. */
export function momentAfter(before: Moment, draw: Draw, passing: Passing): Moment {
  // Why: the first image after a rest counts all the time spent without drawing.
  const elapsed = before.isAtRest ? Math.min(passing.elapsed, FIRST_FRAME) : passing.elapsed;
  draw.advance(elapsed);
  const stage = draw.stage.get();
  const turns = draw.turned();
  const pointer = pushPointer(before.pointer, { ...passing, elapsed, turns, turnsBefore: before.turns });
  const closeness = closenessAfter(before.closeness, draw, elapsed);
  const isAtRest =
    !MOVING_STAGES.includes(stage) &&
    turns === before.turns &&
    closeness === before.closeness &&
    Math.abs(pointer - before.pointer) < TOO_SMALL_TO_SEE;
  return { stage, turns, pointer, closeness, entering: enteringAt(draw), isAtRest };
}

function closenessAfter(before: number, draw: Draw, elapsed: number): number {
  const stage = draw.stage.get();
  if (isOnTheWayIn(stage)) return before;
  const isAboutToStop = stage === 'spinning' && draw.secondsLeft() < SECONDS_TO_COME_CLOSER;
  const target = stage === 'stopped' || isAboutToStop ? 1 : 0;
  const step = elapsed / SECONDS_TO_COME_CLOSER;
  return MathUtils.clamp(target, before - step, before + step);
}

function enteringAt(draw: Draw): number {
  const stage = draw.stage.get();
  // The camera stays in while the wheel fades, or the browser goes to another page.
  if (stage === 'leaving' || stage === 'over') return Infinity;
  return stage === 'entering' ? draw.seconds() : 0;
}

function isOnTheWayIn(stage: Stage): boolean {
  return stage === 'entering' || stage === 'leaving' || stage === 'over';
}
