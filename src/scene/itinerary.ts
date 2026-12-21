import { createListeners } from './listeners';
import { createObservable, type Observed } from './observable';
import type { StopLine } from './stopLine';

/** Where a visitor goes along the stops of a page, as they scroll it or ask for a stop. */
export interface Itinerary<Stop extends string> {
  /** Where the camera has to be, in stops from the first one. Only at a stop, for who prefers less motion. */
  place: () => number;
  /** The same, whatever the visitor prefers. */
  scrolledPlace: () => number;
  /** The one in view, or the closest. */
  stop: Observed<Stop>;
  /** Whether the visitor has scrolled the page at least once: until then, the page invites them to. */
  hasScrolled: Observed<boolean>;
  /** The page opens scrolled this far, in screens: the camera is already there. */
  startAt: (scrolled: number) => void;
  /** The page is scrolled this far, in screens. */
  followScroll: (scrolled: number) => void;
  goTo: (stop: Stop) => void;
  /** Asks the page to scroll this far, in screens: past the last stop too. */
  askToScroll: (scrolled: number) => void;
  prefersLessMotion: () => boolean;
  preferLessMotion: (prefersLessMotion: boolean) => void;
  /** Calls back with how far to scroll the page, in screens, for it to be where the visitor wants to go. */
  onScrollRequest: (listener: (scrolled: number) => void) => () => void;
}

export function createItinerary<Stop extends string>(line: StopLine<Stop>, onChange: () => void): Itinerary<Stop> {
  const stop = createObservable<Stop>(line.closestTo(0));
  const hasScrolled = createObservable(false);
  const scrollRequests = createListeners<number>();
  let scrolledPlace = 0;
  let prefersLessMotion = false;

  const followScroll = (scrolled: number) => {
    scrolledPlace = line.placeAt(scrolled);
    stop.set(line.closestTo(scrolledPlace));
    if (scrolledPlace > 0) hasScrolled.set(true);
    onChange();
  };

  return {
    place: () => (prefersLessMotion ? line.placeAt(line.scrollTo(stop.get())) : scrolledPlace),
    scrolledPlace: () => scrolledPlace,
    stop,
    hasScrolled,
    startAt: followScroll,
    followScroll,
    goTo: (destination) => {
      if (!line.isAt(scrolledPlace, destination)) scrollRequests.tell(line.scrollTo(destination));
    },
    askToScroll: scrollRequests.tell,
    prefersLessMotion: () => prefersLessMotion,
    preferLessMotion: (prefers) => {
      prefersLessMotion = prefers;
      onChange();
    },
    onScrollRequest: scrollRequests.listen,
  };
}
