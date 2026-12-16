import type { Steering } from '@/scene/followArrows';
import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { type Character, characterAfter, characterOn, isAtRest, ringBell, type Wish } from './character';
import { type Floor, FLOORS } from './looks';

const [FIRST_FLOOR] = FLOORS;

/** The character in the building, and what the visitor asks of them. */
export interface Tour {
  floor: Observed<Floor>;
  character: () => Character;
  goUp: () => void;
  goDown: () => void;
  steer: (steering: Steering) => void;
  ring: () => void;
  prefersLessMotion: () => boolean;
  preferLessMotion: (prefersLessMotion: boolean) => void;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
  isAtRest: () => boolean;
  /** Calls back each time the visitor asks for something. Returns what stops it. */
  onRequest: (listener: () => void) => () => void;
}

export function createTour(): Tour {
  const floor = createObservable<Floor>(FIRST_FLOOR);
  const requests = createListeners<void>();
  let character = characterOn(FIRST_FLOOR);
  let wish: Wish = { floor: FIRST_FLOOR, steering: 0, prefersLessMotion: false };

  const ask = (change: Partial<Wish>) => {
    wish = { ...wish, ...change };
    floor.set(wish.floor);
    requests.tell();
  };
  const climb = (floors: number) => {
    const next = FLOORS[FLOORS.indexOf(wish.floor) + floors];
    if (next) ask({ floor: next });
  };

  return {
    floor,
    character: () => character,
    goUp: () => climb(1),
    goDown: () => climb(-1),
    steer: (steering) => ask({ steering }),
    ring: () => {
      character = ringBell(character);
      requests.tell();
    },
    prefersLessMotion: () => wish.prefersLessMotion,
    preferLessMotion: (prefersLessMotion) => ask({ prefersLessMotion }),
    advance: (elapsed) => {
      character = characterAfter(character, wish, elapsed);
    },
    isAtRest: () => isAtRest(character, wish),
    onRequest: requests.listen,
  };
}
