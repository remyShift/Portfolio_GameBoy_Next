/** The stops of a page that scrolls along a line, each one a screen after the other. Places are counted in stops. */
export interface StopLine<Stop extends string> {
  /** How far the page scrolls from the first stop to the last, in screens, like every scroll here. */
  length: number;
  /** Where the visit is when the page is scrolled this far. It goes slower near a stop, to land there easily. */
  placeAt: (scrolled: number) => number;
  /** How far to scroll to stand at a stop. */
  scrollTo: (stop: Stop) => number;
  isAt: (place: number, stop: Stop) => boolean;
  closestTo: (place: number) => Stop;
  /** The next stop, even from a stop the page did not quite reach. */
  after: (place: number) => Stop;
  before: (place: number) => Stop;
}

const FROM_STOP_TO_STOP = 1;
// Why under 1: at 1 the visit would stand still at a stop, and the scroll would seem stuck there.
const LINGERING = 0.8;
const FULL_TURN = Math.PI + Math.PI;
// In stops. Why: the scroll is counted in whole pixels, and a stop is often reached within one.
const CLOSE_ENOUGH = 0.01;

export function createStopLine<Stop extends string>(stops: readonly [Stop, ...Stop[]]): StopLine<Stop> {
  const last = stops.length - 1;
  const stopNumber = (number: number) => stops[Math.min(Math.max(number, 0), last)] ?? stops[0];

  return {
    length: last * FROM_STOP_TO_STOP,
    placeAt: (scrolled) => {
      const reached = Math.min(Math.max(scrolled / FROM_STOP_TO_STOP, 0), last);
      const passed = Math.floor(reached);
      const way = reached - passed;
      return passed + way - (LINGERING * Math.sin(FULL_TURN * way)) / FULL_TURN;
    },
    scrollTo: (stop) => stops.indexOf(stop) * FROM_STOP_TO_STOP,
    isAt: (place, stop) => Math.abs(place - stops.indexOf(stop)) < CLOSE_ENOUGH,
    closestTo: (place) => stopNumber(Math.round(place)),
    after: (place) => stopNumber(Math.floor(place + CLOSE_ENOUGH) + 1),
    before: (place) => stopNumber(Math.ceil(place - CLOSE_ENOUGH) - 1),
  };
}
