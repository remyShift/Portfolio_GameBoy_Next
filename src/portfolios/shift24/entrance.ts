import { createObservable, type Observed } from '@/scene/observable';

/** The doors of the shop, which the visitor presses, and the walk through them. */
export interface Entrance {
  /** Whether the visitor has opened the shop. Until then, nothing takes them further than its doors. */
  isOpen: Observed<boolean>;
  /** How far the doors have slid, from 0 to 1. */
  doorsOpening: () => number;
  /** Opens the doors, for the page to go this far, in screens. */
  openTowards: (scroll: number) => void;
  /** Walks to the first fridge from there, in stops from the street. */
  walkFrom: (place: number) => void;
  /** Where the visitor is on their way in, in stops from the street, or null when they are not on it. */
  placeOnTheWay: () => number | null;
  /** Has the page scrolled as far as it was asked to when the doors opened. Only once. */
  goOn: (askToScroll: (scroll: number) => void) => void;
  /** Lets some seconds go by. Returns whether the visitor has just arrived. */
  advance: (elapsed: number) => boolean;
}

// Seconds.
const DOORS_SLIDE = 0.9;
// From the other side of the street, at the pace of someone who comes out of the rain.
const WALK_IN = 3.4;

export function createEntrance({ prefersLessMotion }: { prefersLessMotion: () => boolean }): Entrance {
  const isOpen = createObservable(false);
  let doorsOpening = 0;
  let askedScroll: number | null = null;
  let way: Way | null = null;

  return {
    isOpen,
    doorsOpening: () => doorsOpening,
    openTowards: (scroll) => {
      askedScroll = scroll;
      isOpen.set(true);
    },
    walkFrom: (place) => {
      if (!prefersLessMotion()) way = { from: place, walked: 0 };
    },
    placeOnTheWay: () => way && placeOn(way),
    goOn: (askToScroll) => {
      const scroll = askedScroll;
      askedScroll = null;
      if (scroll !== null) askToScroll(scroll);
    },
    advance: (elapsed) => {
      if (isOpen.get()) doorsOpening = prefersLessMotion() ? 1 : Math.min(doorsOpening + elapsed / DOORS_SLIDE, 1);
      const wasOnTheWay = way !== null;
      way = way && wayAfter(way, elapsed);
      return wasOnTheWay && way === null;
    },
  };
}

/** From where the visitor stood to the first fridge. */
interface Way {
  from: number;
  /** From 0 to 1. */
  walked: number;
}

function wayAfter({ from, walked }: Way, elapsed: number): Way | null {
  const further = walked + elapsed / (WALK_IN * (1 - from));
  return further < 1 ? { from, walked: further } : null;
}

const HALF = 0.5;

/** Slow at both ends. */
function placeOn({ from, walked }: Way): number {
  return from + (1 - from) * HALF * (1 - Math.cos(Math.PI * walked));
}
