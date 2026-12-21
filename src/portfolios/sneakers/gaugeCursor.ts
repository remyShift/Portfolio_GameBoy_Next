import { CAREER } from '@/content/facts';
import { createObservable, type Observed } from '@/scene/observable';

type CareerStep = keyof typeof CAREER;

/** What the gauge measures, from the first step. Kasten and KicksFolio are not there: they have their box (ADR 0011). */
export const MEASURED_STEPS = [
  'maximo',
  'first-piscine',
  'second-piscine',
  'ada',
  'le-wagon',
  'spash',
  'e-commerce',
  'talk',
] as const satisfies CareerStep[];

export type MeasuredStep = (typeof MEASURED_STEPS)[number];

/** The gauge is graduated from January 2020. */
const FIRST_YEAR = 2020;
const MONTHS_IN_A_YEAR = 12;

/** Where a step stands on the gauge: when it began, in months since January 2020. */
export function monthOf(step: MeasuredStep): number {
  const [year = FIRST_YEAR, month = 1] = CAREER[step].from.split('-').map(Number);
  return (year - FIRST_YEAR) * MONTHS_IN_A_YEAR + month - 1;
}

export function hasStepBefore(step: MeasuredStep): boolean {
  return step !== MEASURED_STEPS.at(0);
}

export function hasStepAfter(step: MeasuredStep): boolean {
  return step !== MEASURED_STEPS.at(-1);
}

/** In pixels: how far a finger slides across the gauge to take the cursor to the next step. */
export const SLIDE_TO_THE_NEXT_STEP = 46;

/** The step of the career where the cursor of the gauge stands, and what moves it. */
export interface GaugeCursor {
  step: Observed<MeasuredStep>;
  goForward: () => void;
  goBack: () => void;
  /** A tap on the scale, at this month since January 2020. */
  touch: (month: number) => void;
  /** A finger goes down on the gauge. */
  hold: () => void;
  /** It slides sideways, in pixels: to the right for what comes next. */
  slide: (pixels: number) => void;
}

export function createGaugeCursor(): GaugeCursor {
  const step = createObservable<MeasuredStep>(MEASURED_STEPS[0]);
  const goBy = (steps: number) => step.set(stepNumber(MEASURED_STEPS.indexOf(step.get()) + steps));
  let slid = 0;

  return {
    step,
    goForward: () => goBy(1),
    goBack: () => goBy(-1),
    touch: (month) => step.set(stepClosestTo(month)),
    hold: () => {
      slid = 0;
    },
    slide: (pixels) => {
      // Why: a finger that turns back goes back a step as far as it went forward one, whatever was left of the way.
      if (Math.sign(pixels) === -Math.sign(slid)) slid = 0;
      slid += pixels;
      const steps = Math.trunc(slid / SLIDE_TO_THE_NEXT_STEP);
      if (steps === 0) return;
      const from = MEASURED_STEPS.indexOf(step.get());
      goBy(steps);
      const gone = MEASURED_STEPS.indexOf(step.get()) - from;
      // Why: what slides past the first or the last step is lost, rather than kept for the way back.
      slid = gone === steps ? slid - steps * SLIDE_TO_THE_NEXT_STEP : 0;
    },
  };
}

function stepNumber(number: number): MeasuredStep {
  return MEASURED_STEPS[Math.min(Math.max(number, 0), MEASURED_STEPS.length - 1)]!;
}

function stepClosestTo(month: number): MeasuredStep {
  const distanceTo = (step: MeasuredStep) => Math.abs(monthOf(step) - month);
  return MEASURED_STEPS.reduce((closest, step) => (distanceTo(step) < distanceTo(closest) ? step : closest));
}
