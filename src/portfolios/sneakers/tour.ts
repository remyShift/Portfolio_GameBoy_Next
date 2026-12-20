import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { closestStopTo, isAt, placeAt, scrollTo, type Stop, STOPS, stopAfter, stopBefore } from './stops';

/** Where the visitor is on the pile, and what they ask of it. */
export interface Tour {
  /** Where the camera has to be, in stops from the top of the pile. Only at a stop, for who prefers less motion. */
  place: () => number;
  /** The one in view, or the closest. */
  stop: Observed<Stop>;
  /** The page opens scrolled this far, in screens: the camera is already there. */
  startAt: (scrolled: number) => void;
  /** The page is scrolled this far, in screens. */
  followScroll: (scrolled: number) => void;
  goTo: (stop: Stop) => void;
  /** To the next stop down the pile. */
  goDown: () => void;
  goUp: () => void;
  prefersLessMotion: () => boolean;
  preferLessMotion: (prefersLessMotion: boolean) => void;
  /** Calls back each time something changes that the scene shows. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
  /** Calls back with how far to scroll the page, in screens, for it to be where the visitor wants to go. */
  onScrollRequest: (listener: (scrolled: number) => void) => () => void;
}

export function createTour(): Tour {
  const stop = createObservable<Stop>('top');
  const changes = createListeners<void>();
  const scrollRequests = createListeners<number>();
  let scrolledPlace = 0;
  let prefersLessMotion = false;

  const followScroll = (scrolled: number) => {
    scrolledPlace = placeAt(scrolled);
    stop.set(closestStopTo(scrolledPlace));
    changes.tell();
  };
  const goTo = (destination: Stop) => {
    if (!isAt(scrolledPlace, destination)) scrollRequests.tell(scrollTo(destination));
  };

  return {
    place: () => (prefersLessMotion ? STOPS.indexOf(stop.get()) : scrolledPlace),
    stop,
    startAt: followScroll,
    followScroll,
    goTo,
    goDown: () => goTo(stopAfter(scrolledPlace)),
    goUp: () => goTo(stopBefore(scrolledPlace)),
    prefersLessMotion: () => prefersLessMotion,
    preferLessMotion: (prefers) => {
      prefersLessMotion = prefers;
      changes.tell();
    },
    onChange: changes.listen,
    onScrollRequest: scrollRequests.listen,
  };
}
