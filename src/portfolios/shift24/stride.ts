import { approach } from '@/scene/approach';

/** What a foot lands on. */
export type Ground = 'street' | 'floor';

/** Where the head is around the place where the visitor stands, in the units of the scene. */
export interface Head {
  rise: number;
  sway: number;
}

/** How somebody walks: their steps, and their head that follows them. */
export interface Stride {
  /** The visitor is there `elapsed` seconds later, in stops from the street. Returns what their foot lands on, if it does. */
  walkTo: (place: number, elapsed: number) => Ground | null;
  /** The visitor stops at once, and starts again from wherever they are then. */
  stand: () => void;
  head: () => Head;
  isStill: () => boolean;
}

// The street is longer to cross than a fridge.
const STEPS_ON_THE_WAY_IN = 6;
const STEPS_BETWEEN_STOPS = 2;
// In stops from the street. The camera goes through the doors there.
const DOORS = 0.8;
// In steps a second.
const STROLL = 1.5;
const HURRY = 4;
// In seconds. A page that goes by faster makes no more noise.
const BETWEEN_STEPS = 0.22;
// In steps. The camera slows down so much near a stop that the last step would come after a silence.
const EARLY = 0.12;
// In the units of the scene, which are about metres.
const HIGHEST = 0.045;
const WIDEST = 0.03;

export function createStride(): Stride {
  let walked: number | null = null;
  let sinceLastStep = BETWEEN_STEPS;
  let liveliness = 0;

  return {
    walkTo: (place, elapsed) => {
      // Why: a browser that rounds its clock gives the same time to two images, and a pace needs some.
      if (elapsed <= 0) return null;
      const before = walked ?? stepsTo(place);
      const now = stepsTo(place);
      walked = now;
      sinceLastStep += elapsed;
      liveliness = approach(liveliness, livelinessAt(Math.abs(now - before) / elapsed), elapsed);
      if (!hasLanded(before, now) || sinceLastStep < BETWEEN_STEPS) return null;
      sinceLastStep = 0;
      return place < DOORS ? 'street' : 'floor';
    },
    stand: () => {
      walked = null;
      liveliness = 0;
    },
    head: () => {
      if (liveliness === 0) return { rise: 0, sway: 0 };
      const side = Math.sin(Math.PI * (walked ?? 0));
      return { rise: side * side * liveliness * HIGHEST, sway: side * liveliness * WIDEST };
    },
    isStill: () => liveliness === 0,
  };
}

/** How many steps lead there from the street. A whole number at each stop: the visitor stands there on both feet. */
function stepsTo(place: number): number {
  return place < 1 ? place * STEPS_ON_THE_WAY_IN : STEPS_ON_THE_WAY_IN + (place - 1) * STEPS_BETWEEN_STOPS;
}

/** Whether a step ends between the two, the way that the visitor goes. */
function hasLanded(before: number, now: number): boolean {
  return now > before
    ? Math.floor(now + EARLY) > Math.floor(before + EARLY)
    : Math.ceil(now - EARLY) < Math.ceil(before - EARLY);
}

/** From 0, for a head that stays straight, to 1. Less again above the pace of a walk: the picture would shake. */
function livelinessAt(pace: number): number {
  return Math.min(pace / STROLL, HURRY / pace, 1);
}
