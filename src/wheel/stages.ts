import { createObservable, type Observed } from '@/scene/observable';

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

/** For a stage that ends by itself. */
interface End {
  after: number;
  next: Stage;
}

interface Stages {
  stage: Observed<Stage>;
  /** Since the beginning of the stage. */
  seconds: () => number;
  /** Until its end, for a stage that has one. */
  secondsLeft: () => number;
  isAt: (...stages: Stage[]) => boolean;
  /** Without an end, the stage lasts until something happens. */
  goTo: (next: Stage, end?: End) => void;
  /** Lets this many seconds pass, or less after a freeze, and returns how many did. */
  advance: (elapsed: number) => number;
}

/** Where the visitor is. */
export function createStages(): Stages {
  const stage = createObservable<Stage>('arriving');
  let seconds = 0;
  let end: End | undefined;
  const secondsLeft = () => (end ? end.after - seconds : Infinity);
  const goTo = (next: Stage, nextEnd?: End) => {
    seconds = 0;
    end = nextEnd;
    stage.set(next);
  };

  return {
    stage,
    seconds: () => seconds,
    secondsLeft,
    isAt: (...stages) => stages.includes(stage.get()),
    goTo,
    advance: (elapsed) => {
      const passed = Math.min(elapsed, LONGEST_FRAME);
      seconds += passed;
      if (end && secondsLeft() <= 0) goTo(end.next);
      return passed;
    },
  };
}
