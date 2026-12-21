import { drawPortfolio, type PortfolioOnTheWheel, ON_THE_WHEEL } from '@/lib/portfolioChoice';
import { createObservable, type Observable, type Observed } from '@/scene/observable';
import { seatsFor } from './seats';
import { type Launch, spinFor } from './spin';
import { createStages, ENTRY_SECONDS, type Stage } from './stages';
import { createTurning, type Turning } from './turning';

/** Who sits where around the wheel. */
export const SEATS = seatsFor(ON_THE_WHEEL);

/** How the visitor comes to the portfolio. */
export type WayIn = 'through the wheel' | 'without the wheel';

export interface Draw {
  stage: Observed<Stage>;
  /** The one that the wheel gives, or that the visitor chose. */
  portfolio: Observed<PortfolioOnTheWheel>;
  /** Whether there is a wheel to draw. It never goes back: it is still there while it fades. */
  isWheelExpected: Observed<boolean>;
  /** Whether that one is loaded under the wheel. */
  isLoaded: () => boolean;
  /** Settled when the portfolio under the wheel can start. */
  opening: Promise<WayIn>;
  /** Since the beginning of the stage. */
  seconds: () => number;
  /** Until the end of the stage, for one that ends by itself. */
  secondsLeft: () => number;
  /** How far the wheel has turned clockwise, in turns. */
  turned: () => number;
  /** The page knows that the wheel can come, and draws it. */
  awaitWheel: () => void;
  /** The wheel can be seen: it comes in turning. */
  show: () => void;
  /** Whether a hand holds the wheel. */
  isHeld: Observed<boolean>;
  hold: () => void;
  /** Follows the hand that holds the wheel. */
  turnBy: (turns: number) => void;
  launch: (launch: Launch) => void;
  /** The hand lets go without launching anything: the wheel rests again where it was drawn, or on the nearest seat. */
  putDown: () => void;
  /** Back to the still wheel, from a result that the visitor leaves. */
  startOver: () => void;
  /** Goes into the portfolio that the wheel gave. */
  enter: () => void;
  openChoice: () => void;
  closeChoice: () => void;
  /** Goes into this one, whatever the wheel gave. */
  choose: (portfolio: PortfolioOnTheWheel) => void;
  /** Lets this many seconds pass. */
  advance: (elapsed: number) => void;
  /** Straight to the portfolio under the wheel: the wheel cannot be drawn. */
  skip: () => void;
  /** Straight to it too, unless the wheel came in the meantime. */
  giveUp: () => void;
}

/**
 * What happens in front of the wheel, from the empty page to the portfolio. The first spin gives the one that the server
 * has drawn, loaded under the wheel. `chance` gives a number from 0 up to 1, for each of the next ones and for the spin.
 */
export function createDraw(loaded: PortfolioOnTheWheel, chance: () => number): Draw {
  const portfolio = createObservable(loaded);
  const isWheelExpected = createObservable(false);
  const turning = createTurning(SEATS);
  const isLoaded = () => portfolio.get() === loaded;
  const stages = createStages();
  const { stage, seconds, secondsLeft, isAt, goTo } = stages;
  const wheel = { stages, portfolio, turning };

  return {
    ...{ stage, portfolio, isLoaded, isWheelExpected, seconds, secondsLeft, turned: turning.turned },
    ...{ opening: openingOf({ stage, isLoaded }), ...byHand(wheel, chance), ...waysIn(wheel, isLoaded) },
    awaitWheel: () => {
      if (!isAt('arriving')) return;
      isWheelExpected.set(true);
      goTo('waiting');
    },
    show: () => {
      if (!isAt('waiting')) return;
      goTo('still');
      turning.arrive();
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

interface Wheel {
  stages: ReturnType<typeof createStages>;
  portfolio: Observable<PortfolioOnTheWheel>;
  turning: Turning<PortfolioOnTheWheel>;
}

/** What a hand does to the wheel, and the spins that come out of it. */
function byHand(
  { stages: { isAt, goTo }, portfolio, turning }: Wheel,
  chance: () => number,
): Pick<Draw, 'isHeld' | 'hold' | 'turnBy' | 'launch' | 'putDown' | 'startOver'> {
  const isHeld = createObservable(false);
  let isFirstSpin = true;
  const isAtRest = () => isAt('still', 'stopped');

  return {
    isHeld,
    hold: () => {
      if (!isAtRest()) return;
      isHeld.set(true);
      turning.hold();
    },
    turnBy: (turns) => {
      if (isAtRest()) turning.turnBy(turns);
    },
    launch: (launch) => {
      isHeld.set(false);
      if (!isAtRest()) return;
      if (!isFirstSpin) portfolio.set(drawPortfolio(chance(), portfolio.get()));
      isFirstSpin = false;
      const spin = spinFor(launch, chance());
      turning.spinTo(portfolio.get(), spin);
      goTo('spinning', { after: spin.seconds, next: 'stopped' });
    },
    putDown: () => {
      isHeld.set(false);
      if (isAt('stopped')) turning.rollTo(portfolio.get());
      if (isAt('still')) turning.settle();
    },
    startOver: () => {
      if (isAt('stopped')) goTo('still');
    },
  };
}

/** Into the portfolio that came out, or into one chosen by hand. */
function waysIn(
  { stages: { stage, isAt, goTo }, portfolio, turning }: Wheel,
  isLoaded: () => boolean,
): Pick<Draw, 'enter' | 'openChoice' | 'closeChoice' | 'choose'> {
  let stageBeforeChoice: Stage = 'still';
  const goIn = () => {
    // Why: the camera goes to the top, and a hand may have turned the wheel since it stopped.
    turning.rollTo(portfolio.get());
    goTo('entering', { after: ENTRY_SECONDS, next: isLoaded() ? 'over' : 'leaving' });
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

function openingOf(draw: Opening): Promise<WayIn> {
  return new Promise((resolve) => {
    draw.stage.subscribe(() => {
      if (isOpen(draw)) resolve(draw.stage.get() === 'entering' ? 'through the wheel' : 'without the wheel');
    });
  });
}

/** Whether the portfolio under the wheel is there, even if the wheel still hides it. */
export function isOpen({ stage, isLoaded }: Opening): boolean {
  return stage.get() === 'over' || (stage.get() === 'entering' && isLoaded());
}

const HAS_LANGUAGES: Record<Stage, boolean> = {
  arriving: false,
  waiting: false,
  still: true,
  spinning: true,
  stopped: true,
  choosing: true,
  entering: false,
  leaving: false,
  over: false,
};

/** Whether the visitor can change the language: in front of the wheel, but not on their way into a portfolio. */
export function canChangeLanguage({ stage }: Pick<Draw, 'stage'>): boolean {
  return HAS_LANGUAGES[stage.get()];
}
