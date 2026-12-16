import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import {
  type Character,
  characterAfter,
  characterAt,
  doorAt,
  floorAt,
  isAtDoor,
  isAtRest,
  type Wish,
} from './character';
import { createDoorbell, type Doorbell } from './doorbell';
import { type Floor, FLOORS } from './looks';
import { createMenu, type Menu } from './menu';
import { positionAt, scrollToDoorOf } from './pageScroll';
import { createReading, type Reader } from './reading';

/** The character in the building, and what the visitor asks of them. */
export interface Tour
  extends Reader, Menu, Pick<Doorbell, 'answer' | 'refusals' | 'isRinging' | 'jolt' | 'openingOf' | 'closenessTo'> {
  /** Where the visitor wants the character to be, even when they are still on their way. */
  floor: Observed<Floor>;
  /** Whether the visitor has already climbed or rung: they know what can be done here. */
  hasExplored: Observed<boolean>;
  character: () => Character;
  /** The page opens scrolled this far, in screens: the character is already there. */
  startAt: (scrolled: number) => void;
  /** The page is scrolled this far, in screens. */
  followScroll: (scrolled: number) => void;
  goTo: (floor: Floor) => void;
  /** To the next door above, from a door or from the stairs. */
  goUp: () => void;
  goDown: () => void;
  /** Takes the character to a door to ring there. Closes it when it is open. */
  ring: (floor: Floor) => void;
  prefersLessMotion: () => boolean;
  preferLessMotion: (prefersLessMotion: boolean) => void;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
  isAtRest: () => boolean;
  /** Calls back each time the visitor asks for something. Returns what stops it. */
  onRequest: (listener: () => void) => () => void;
  /** Calls back with how far to scroll the page, in screens, for it to be where the visitor wants to go. */
  onScrollRequest: (listener: (scrolled: number) => void) => () => void;
}

const [FIRST_FLOOR] = FLOORS;

export function createTour(): Tour {
  const doorbell = createDoorbell();
  const menu = createMenu();
  const hasExplored = createObservable(false);
  const requests = createListeners<void>();
  const { wish, ...itinerary } = createItinerary(({ position }) => {
    doorbell.leaveUnless(doorAt(position));
    if (floorAt(position) !== FIRST_FLOOR) hasExplored.set(true);
    requests.tell();
  });
  const { standAt, ...walk } = createWalk(wish, doorbell);

  return {
    ...itinerary,
    ...walk,
    ...menu,
    ...createReading(doorbell.answer),
    answer: doorbell.answer,
    refusals: doorbell.refusals,
    hasExplored,
    isRinging: doorbell.isRinging,
    jolt: doorbell.jolt,
    openingOf: doorbell.openingOf,
    closenessTo: doorbell.closenessTo,
    startAt: (scrolled) => {
      itinerary.followScroll(scrolled);
      standAt(itinerary.floor.get());
    },
    goTo: (destination) => {
      menu.foldMenu();
      itinerary.goTo(destination);
    },
    ring: (visited) => {
      itinerary.goTo(visited);
      doorbell.ring(visited);
      hasExplored.set(true);
      requests.tell();
    },
    onRequest: requests.listen,
  };
}

interface Walk extends Pick<Tour, 'character' | 'advance' | 'isAtRest'> {
  /** Puts the character at a door, without the way there. */
  standAt: (floor: Floor) => void;
}

/** Takes the character where the visitor wants to go, and lets the doors answer once they are there. */
function createWalk(wish: () => Wish, doorbell: Doorbell): Walk {
  let character = characterAt(FIRST_FLOOR);

  return {
    character: () => character,
    standAt: (floor) => {
      character = characterAt(floor);
    },
    advance: (elapsed) => {
      character = characterAfter(character, wish(), elapsed);
      const passed = wish().prefersLessMotion ? Infinity : elapsed;
      doorbell.advance(passed, (visited) => isAtDoor(character, visited));
    },
    isAtRest: () => isAtRest(character, wish()) && doorbell.isAtRest(),
  };
}

/** Where the visitor wants to go, whether they scroll the page or ask for a floor. */
function createItinerary(onChange: (wish: Wish) => void) {
  const floor = createObservable<Floor>(FIRST_FLOOR);
  const scrollRequests = createListeners<number>();
  let wish: Wish = { position: 0, prefersLessMotion: false };

  const ask = (change: Partial<Wish>) => {
    wish = { ...wish, ...change };
    floor.set(floorAt(wish.position));
    onChange(wish);
  };
  const goTo = (destination: Floor | undefined) => {
    if (!destination || doorAt(wish.position) === destination) return;
    ask({ position: FLOORS.indexOf(destination) });
    scrollRequests.tell(scrollToDoorOf(destination));
  };

  return {
    wish: () => wish,
    floor,
    followScroll: (scrolled: number) => ask({ position: positionAt(scrolled) }),
    prefersLessMotion: () => wish.prefersLessMotion,
    preferLessMotion: (prefersLessMotion: boolean) => ask({ prefersLessMotion }),
    goTo,
    goUp: () => goTo(FLOORS[Math.floor(wish.position) + 1]),
    goDown: () => goTo(FLOORS[Math.ceil(wish.position) - 1]),
    onScrollRequest: scrollRequests.listen,
  };
}
