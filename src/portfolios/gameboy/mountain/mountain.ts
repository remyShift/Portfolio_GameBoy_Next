import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { isDirection, type Press } from '../buttons';
import { type Climber, climberAfter, climberAt, hasReached } from './climber';
import {
  MOUNTAIN_AT_START,
  type MountainRequest,
  type MountainScreen,
  outcomeOf,
  type ReadablePlace,
  withAddressCopied,
} from './mountainScreen';

/** The mountain shown on the screen of the console, climbed with its buttons. */
export interface Mountain {
  screen: Observed<MountainScreen>;
  climber: Observed<Climber>;
  press: (press: Press) => void;
  /** Lets `elapsed` seconds pass for the climber. */
  advance: (elapsed: number) => void;
  /** Tells the visitor that the address is copied. */
  confirmCopy: () => void;
  /** Returns what stops listening. */
  onRequest: (listener: (request: MountainRequest) => void) => () => void;
}

export function createMountain(pageCount: (place: ReadablePlace) => number): Mountain {
  const screen = createObservable(MOUNTAIN_AT_START);
  const climber = createObservable(climberAt(MOUNTAIN_AT_START.place));
  const requests = createListeners<MountainRequest>();

  return {
    screen,
    climber,
    press: (press) => {
      if (isAheadOfTheClimber(press, screen.get(), climber.get())) return;
      const outcome = outcomeOf(screen.get(), press.button, pageCount);
      screen.set(outcome.screen);
      if (outcome.request) requests.tell(outcome.request);
    },
    advance: (elapsed) => climber.set(climberAfter(climber.get(), screen.get().place, elapsed)),
    confirmCopy: () => screen.set(withAddressCopied(screen.get())),
    onRequest: requests.listen,
  };
}

/** A direction held down repeats faster than anyone walks: the next step waits for the climber. */
function isAheadOfTheClimber(
  { button, isRepeated }: Press,
  { place, view }: MountainScreen,
  climber: Climber,
): boolean {
  const isWalking = view.kind === 'trail' || view.kind === 'reading';
  return isRepeated && isDirection(button) && isWalking && !hasReached(climber, place);
}
