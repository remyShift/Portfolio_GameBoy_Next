import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { SHUT, startClosing } from '@/scene/opening';
import { arrivingPile, type MovingPile, restingPile } from './fall';
import { createGaugeCursor, type GaugeCursor } from './gaugeCursor';
import { isReadable, type Opening, openingAfter, pileDuring, startOpening } from './opening';
import type { BoxInThePile } from './pile';
import { type Stop, STOP_LINE } from './stops';

/** A box out of the pile, for those who show its story. */
export interface BoxOut {
  box: BoxInThePile;
  isReadable: boolean;
  /** On its way back into the pile. */
  isPutBack: boolean;
}

/** Where the visitor is on the pile, and what they ask of it. */
export interface Tour extends Omit<Itinerary<Stop>, 'scrolledPlace' | 'askToScroll'> {
  /** To the next stop down the pile. */
  goDown: () => void;
  goUp: () => void;
  /** The pile is drawn for the first time: its boxes fall onto each other, unless the visitor prefers less motion. */
  arrive: () => void;
  /** Whether the boxes have landed, and one can be opened. */
  hasLanded: Observed<boolean>;
  pile: () => MovingPile;
  opening: () => Opening;
  /** What can be read of the box that is out of the pile. Told only when it changes, not at each image. */
  boxOut: Observed<BoxOut | null>;
  /** Takes a box out of the pile and opens it, once the pile has landed and if no other box is out. */
  openBox: (box: BoxInThePile) => void;
  /** Puts the box that is out back in the pile. */
  closeBox: () => void;
  /** The step of the career where the cursor of the gauge stands. */
  gauge: GaugeCursor;
  /** Whether a hand across the screen goes from step to step on the gauge, rather than turning the pile. */
  isMeasuring: () => boolean;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
  /** Calls back each time something changes that the scene shows. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
}

export function createTour(): Tour {
  const changes = createListeners<void>();
  const itinerary = createItinerary(STOP_LINE, changes.tell);
  const boxes = createBoxes({ prefersLessMotion: itinerary.prefersLessMotion, onRequest: changes.tell });
  const gauge = createGaugeCursor();
  gauge.step.subscribe(changes.tell);
  // Why: the page does not scroll while a box is out, and the visit stays with it.
  const goTo = (destination: Stop) => {
    if (boxes.opening().phase === 'shut') itinerary.goTo(destination);
  };

  return {
    ...itinerary,
    ...boxes,
    openBox: (box) => {
      if (!boxes.canOpen()) return;
      itinerary.goTo(box);
      boxes.openBox(box);
    },
    goTo,
    goDown: () => goTo(STOP_LINE.after(itinerary.scrolledPlace())),
    goUp: () => goTo(STOP_LINE.before(itinerary.scrolledPlace())),
    gauge,
    isMeasuring: () => itinerary.stop.get() === 'gauge' && boxes.opening().phase === 'shut',
    onChange: changes.listen,
  };
}

// Seconds. Until then the boxes still fall onto each other, and none can be taken out.
const LANDING = 2;

interface Boxing {
  prefersLessMotion: () => boolean;
  /** Each time the visitor opens a box or puts it back. */
  onRequest: () => void;
}

/** The boxes of the pile, as they fall and as one is taken out to be opened. */
function createBoxes({ prefersLessMotion, onRequest }: Boxing) {
  let pile = restingPile();
  let opening: Opening = SHUT;
  // Why: before the pile is drawn, there is nothing to open.
  let landing = Infinity;
  const hasLanded = createObservable(false);
  const { boxOut, tell } = createBoxOut();
  const change = (next: Opening) => {
    opening = next;
    tell(opening);
  };

  return {
    boxOut,
    hasLanded,
    arrive: () => {
      landing = prefersLessMotion() ? 0 : LANDING;
      pile = prefersLessMotion() ? restingPile() : arrivingPile();
      hasLanded.set(landing <= 0);
    },
    pile: () => pile,
    opening: () => opening,
    canOpen: () => hasLanded.get() && opening.phase === 'shut',
    openBox: (box: BoxInThePile) => {
      change(startOpening(opening, box));
      onRequest();
    },
    closeBox: () => {
      change(startClosing(opening));
      onRequest();
    },
    advance: (elapsed: number) => {
      const visit = { elapsed, prefersLessMotion: prefersLessMotion() };
      landing -= elapsed;
      hasLanded.set(landing <= 0);
      change(openingAfter(opening, elapsed, visit));
      pile = pileDuring(pile, opening, visit);
    },
  };
}

/** What is told of the box that is out: only when it changes, not at each image. */
function createBoxOut() {
  const boxOut = createObservable<BoxOut | null>(null);
  return {
    boxOut,
    tell: (opening: Opening) => {
      const [told, now] = [boxOut.get(), boxOutDuring(opening)];
      const isSame =
        told?.box === now?.box && told?.isReadable === now?.isReadable && told?.isPutBack === now?.isPutBack;
      if (!isSame) boxOut.set(now);
    },
  };
}

function boxOutDuring(opening: Opening): BoxOut | null {
  if (opening.phase === 'shut') return null;
  return { box: opening.box, isReadable: isReadable(opening), isPutBack: opening.phase === 'closing' };
}
