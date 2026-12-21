import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { type Stop, STOP_LINE, WALK_LENGTH } from './stops';

/** Where the visitor is in the shop, and what they ask of it. */
export interface Tour extends Omit<Itinerary<Stop>, 'scrolledPlace' | 'askToScroll'> {
  /** To the next stop. From the till, to the ticket. */
  goForward: () => void;
  goBack: () => void;
  /** Whether the ticket comes over the scene: what is written over the shop leaves it the screen. */
  isTicketOut: Observed<boolean>;
  goToTicket: () => void;
  /** Calls back each time something changes that the scene shows. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
}

// In screens past the till.
const TICKET_COMES = 0.05;
/** The top of the ticket is then near the top of the screen. */
const TICKET_IN_VIEW = 0.9;

export function createTour(): Tour {
  const changes = createListeners<void>();
  const { askToScroll, scrolledPlace, ...itinerary } = createItinerary(STOP_LINE, changes.tell);
  const isTicketOut = createObservable(false);
  const followScroll = (scrolled: number) => {
    isTicketOut.set(scrolled > WALK_LENGTH + TICKET_COMES);
    itinerary.followScroll(scrolled);
  };
  const goToTicket = () => askToScroll(WALK_LENGTH + TICKET_IN_VIEW);

  return {
    ...itinerary,
    startAt: followScroll,
    followScroll,
    isTicketOut,
    goToTicket,
    goForward: () => {
      if (STOP_LINE.isAt(scrolledPlace(), 'till')) goToTicket();
      else itinerary.goTo(STOP_LINE.after(scrolledPlace()));
    },
    goBack: () => itinerary.goTo(STOP_LINE.before(scrolledPlace())),
    onChange: changes.listen,
  };
}
