import { drawPortfolio, type Portfolio, PORTFOLIOS } from '@/lib/portfolioChoice';
import { createObservable, type Observable, type Observed } from '@/scene/observable';
import { seatsFor } from './seats';
import { createStages, type Stage } from './stages';
import { createTurning, type Launch, type Turning } from './turning';

/** Who sits where around the wheel. */
export const SEATS = seatsFor(PORTFOLIOS);

export interface Draw {
  stage: Observed<Stage>;
  /** The one that the wheel gives, or that the visitor chose. */
  portfolio: Observed<Portfolio>;
  /** Whether there is a wheel to draw. It never goes back: it is still there while it fades. */
  isWheelExpected: Observed<boolean>;
  /** Whether that one is loaded under the wheel. */
  isLoaded: () => boolean;
  /** Settled when the portfolio under the wheel can start. */
  opening: Promise<void>;
  /** Since the beginning of the stage. */
  seconds: () => number;
  /** How far the wheel has turned clockwise, in turns. */
  turned: () => number;
  /** The page knows that the wheel can come, and draws it. */
  awaitWheel: () => void;
  /** The wheel can be seen. */
  show: () => void;
  /** Follows the hand that holds the wheel. */
  turnBy: (turns: number) => void;
  launch: (launch: Launch) => void;
  /** Goes into the portfolio that the wheel gave. */
  enter: () => void;
  openChoice: () => void;
  closeChoice: () => void;
  /** Goes into this one, whatever the wheel gave. */
  choose: (portfolio: Portfolio) => void;
  /** Lets this many seconds pass. */
  advance: (elapsed: number) => void;
  /** Straight to the portfolio under the wheel: the wheel cannot be drawn. */
  skip: () => void;
  /** Straight to it too, unless the wheel came in the meantime. */
  giveUp: () => void;
}

/**
 * What happens in front of the wheel, from the empty page to the portfolio. The first spin gives the one that the server
 * has drawn, loaded under the wheel. `chance` gives a number from 0 up to 1 for each of the next ones.
 */
export function createDraw(loaded: Portfolio, chance: () => number): Draw {
  const portfolio = createObservable(loaded);
  const isWheelExpected = createObservable(false);
  const turning = createTurning(SEATS);
  const isLoaded = () => portfolio.get() === loaded;
  const stages = createStages({ stageAfterEntering: () => (isLoaded() ? 'over' : 'leaving') });
  const { stage, seconds, isAt, goTo } = stages;

  return {
    ...{ stage, portfolio, isLoaded, isWheelExpected, seconds, turned: turning.turned },
    ...{ opening: openingOf({ stage, isLoaded }), ...waysIn(stages, { portfolio, turning }) },
    awaitWheel: () => {
      if (!isAt('arriving')) return;
      isWheelExpected.set(true);
      goTo('waiting');
    },
    show: () => {
      if (isAt('waiting')) goTo('still');
    },
    turnBy: (turns) => {
      if (isAt('still', 'stopped')) turning.turnBy(turns);
    },
    launch: (launch) => {
      if (!isAt('still', 'stopped')) return;
      if (isAt('stopped')) portfolio.set(drawPortfolio(chance(), portfolio.get()));
      turning.spinTo(portfolio.get(), launch);
      goTo('spinning');
    },
    advance: (elapsed) => turning.advance(stages.advance(elapsed)),
    skip: () => {
      portfolio.set(loaded);
      goTo('over');
    },
    giveUp: () => {
      if (isAt('waiting')) goTo('over');
    },
  };
}

interface Given {
  portfolio: Observable<Portfolio>;
  turning: Turning<Portfolio>;
}

/** Into the portfolio that came out, or into one chosen by hand. */
function waysIn(
  { stage, isAt, goTo }: ReturnType<typeof createStages>,
  { portfolio, turning }: Given,
): Pick<Draw, 'enter' | 'openChoice' | 'closeChoice' | 'choose'> {
  let stageBeforeChoice: Stage = 'still';
  const goIn = () => {
    // Why: the camera goes to the top, and a hand may have turned the wheel since it stopped.
    turning.rollTo(portfolio.get());
    goTo('entering');
  };

  return {
    enter: () => {
      if (isAt('stopped')) goIn();
    },
    openChoice: () => {
      if (!isAt('still', 'stopped')) return;
      stageBeforeChoice = stage.get();
      goTo('choosing');
    },
    closeChoice: () => {
      if (isAt('choosing')) goTo(stageBeforeChoice);
    },
    choose: (chosen) => {
      if (!isAt('choosing')) return;
      portfolio.set(chosen);
      goIn();
    },
  };
}

type Opening = Pick<Draw, 'stage' | 'isLoaded'>;

function openingOf(draw: Opening): Promise<void> {
  return new Promise((resolve) => {
    draw.stage.subscribe(() => {
      if (isOpen(draw)) resolve();
    });
  });
}

/** Whether the portfolio under the wheel is there, even if the wheel still hides it. */
export function isOpen({ stage, isLoaded }: Opening): boolean {
  return stage.get() === 'over' || (stage.get() === 'entering' && isLoaded());
}
