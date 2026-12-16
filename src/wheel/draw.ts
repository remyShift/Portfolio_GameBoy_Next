import { createObservable, type Observed } from '@/scene/observable';
import { SPIN_SECONDS } from './spin';

/** From the stop of the wheel to the portfolio: a moment on the winner, then the way in. */
export const ENTRY_SECONDS = 0.75;

// Why: the portfolio starts behind the wheel and may hold the page for a while. The way in waits for it.
const LONGEST_FRAME = 0.1;

export type Stage = 'arriving' | 'waiting' | 'spinning' | 'entering' | 'over';

const NEXT_STAGES: Partial<Record<Stage, { next: Stage; after: number }>> = {
  spinning: { next: 'entering', after: SPIN_SECONDS },
  entering: { next: 'over', after: ENTRY_SECONDS },
};

export interface Draw {
  stage: Observed<Stage>;
  /** Whether there is a wheel to draw. It never goes back: a wheel that was skipped is still there while it fades. */
  isWheelExpected: Observed<boolean>;
  /** Settled when the portfolio can start: the wheel has stopped, or never turns. */
  opening: Promise<void>;
  /** Since the beginning of the stage. */
  seconds: () => number;
  /** The page knows that the wheel will turn, and draws it. */
  awaitWheel: () => void;
  /** The wheel can be seen. */
  start: () => void;
  /** Lets this many seconds pass. */
  advance: (elapsed: number) => void;
  /** Straight to the portfolio: the visitor is in a hurry, or the wheel cannot be drawn. */
  skip: () => void;
  /** Straight to the portfolio too, unless the wheel came in the meantime. */
  giveUp: () => void;
}

/** Whether the portfolio is there, even if the wheel still hides it. */
export function isOpen(stage: Stage): boolean {
  return stage === 'entering' || stage === 'over';
}

/** What happens on a first visit, from the empty page to the portfolio. The server has already drawn the winner. */
export function createDraw(): Draw {
  const stage = createObservable<Stage>('arriving');
  const isWheelExpected = createObservable(false);
  let seconds = 0;
  const opening = new Promise<void>((resolve) => {
    stage.subscribe(() => {
      if (isOpen(stage.get())) resolve();
    });
  });

  const leave = (current: Stage, next: Stage) => {
    if (stage.get() === current) stage.set(next);
  };

  return {
    stage,
    isWheelExpected,
    opening,
    seconds: () => seconds,
    awaitWheel: () => {
      if (stage.get() !== 'arriving') return;
      isWheelExpected.set(true);
      stage.set('waiting');
    },
    start: () => leave('waiting', 'spinning'),
    advance: (elapsed) => {
      const step = NEXT_STAGES[stage.get()];
      if (!step) return;

      seconds += Math.min(elapsed, LONGEST_FRAME);
      if (seconds < step.after) return;
      seconds -= step.after;
      stage.set(step.next);
    },
    skip: () => stage.set('over'),
    giveUp: () => leave('waiting', 'over'),
  };
}
