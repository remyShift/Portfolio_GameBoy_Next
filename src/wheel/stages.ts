import { createObservable, type Observed } from '@/scene/observable';
import { SPIN_SECONDS } from './spin';

/** From the press on the button to the portfolio. */
export const ENTRY_SECONDS = 0.75;

// Why: the portfolio starts behind the wheel and may hold the page for a while. The way in waits for it.
const LONGEST_FRAME = 0.1;

export type Stage =
  | 'arriving'
  /** The page waits for the wheel. */
  | 'waiting'
  /** The wheel waits for the visitor to launch it. */
  | 'still'
  | 'spinning'
  /** It has given a portfolio, and waits for the visitor again. */
  | 'stopped'
  /** The visitor takes a portfolio by hand. */
  | 'choosing'
  | 'entering'
  /** The camera is in, and the portfolio is on another page. */
  | 'leaving'
  | 'over';

interface Stages {
  stage: Observed<Stage>;
  /** Since the beginning of the stage. */
  seconds: () => number;
  isAt: (...stages: Stage[]) => boolean;
  goTo: (next: Stage) => void;
  /** Lets this many seconds pass, or less after a freeze, and returns how many did. */
  advance: (elapsed: number) => number;
}

interface Course {
  stageAfterEntering: () => Stage;
}

/** Where the visitor is. The spin and the way in end by themselves, the other stages when something happens. */
export function createStages({ stageAfterEntering }: Course): Stages {
  const stage = createObservable<Stage>('arriving');
  let seconds = 0;
  const goTo = (next: Stage) => {
    seconds = 0;
    stage.set(next);
  };

  return {
    stage,
    seconds: () => seconds,
    isAt: (...stages) => stages.includes(stage.get()),
    goTo,
    advance: (elapsed) => {
      const passed = Math.min(elapsed, LONGEST_FRAME);
      seconds += passed;
      if (stage.get() === 'spinning' && seconds >= SPIN_SECONDS) goTo('stopped');
      if (stage.get() === 'entering' && seconds >= ENTRY_SECONDS) goTo(stageAfterEntering());
      return passed;
    },
  };
}
