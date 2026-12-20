import { PILE } from './pile';

/** Where the visit stops a moment, from the top of the pile to its foot. */
export const STOPS = ['top', ...PILE, 'gauge', 'empty-box'] as const;

export type Stop = (typeof STOPS)[number];

// In screens scrolled, like every scroll here.
const FROM_STOP_TO_STOP = 1;
// Why under 1: at 1 the visit would stand still at a stop, and the scroll would seem stuck there.
const LINGERING = 0.8;
const FULL_TURN = Math.PI + Math.PI;
const LAST_PLACE = STOPS.length - 1;

/** How far the page scrolls, from the top of the pile to the empty box. */
export const PAGE_LENGTH = LAST_PLACE * FROM_STOP_TO_STOP;

/** Where the visit is, in stops, when the page is scrolled this far. It goes slower near a stop, to land there easily. */
export function placeAt(scrolled: number): number {
  const stops = Math.min(Math.max(scrolled / FROM_STOP_TO_STOP, 0), LAST_PLACE);
  const passed = Math.floor(stops);
  const way = stops - passed;
  return passed + way - (LINGERING * Math.sin(FULL_TURN * way)) / FULL_TURN;
}

/** How far to scroll to stand at a stop. */
export function scrollTo(stop: Stop): number {
  return STOPS.indexOf(stop) * FROM_STOP_TO_STOP;
}

// In stops. Why: the scroll is counted in whole pixels, and a stop is often reached within one.
const CLOSE_ENOUGH = 0.01;

export function isAt(place: number, stop: Stop): boolean {
  return Math.abs(place - STOPS.indexOf(stop)) < CLOSE_ENOUGH;
}

export function closestStopTo(place: number): Stop {
  return stopNumber(Math.round(place));
}

/** Where the arrow goes down to: the next stop, even from a stop the page did not quite reach. */
export function stopAfter(place: number): Stop {
  return stopNumber(Math.floor(place + CLOSE_ENOUGH) + 1);
}

export function stopBefore(place: number): Stop {
  return stopNumber(Math.ceil(place - CLOSE_ENOUGH) - 1);
}

function stopNumber(number: number): Stop {
  return STOPS[Math.min(Math.max(number, 0), LAST_PLACE)]!;
}
