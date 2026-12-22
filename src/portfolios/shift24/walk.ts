import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createObservable, type Observed } from '@/scene/observable';
import { createEntrance, type Entrance } from './entrance';
import { DOORSTEP, FIRST_FRIDGE, type Stop, STOP_LINE, WALK_LENGTH } from './stops';

/** Where the visitor goes: from the street to the till, through the doors that they open, then on to the ticket. */
export interface Walk extends Omit<Itinerary<Stop>, 'askToScroll'>, Pick<Entrance, 'isOpen' | 'doorsOpening'> {
  /** Opens the doors, and goes to the first fridge. */
  enter: () => void;
  /** Whether the visitor has come in, in front of the fridges. */
  isInside: Observed<boolean>;
  goToTicket: () => void;
  /** Whether the ticket comes over the scene: what is written over the shop leaves it the screen. */
  isTicketOut: Observed<boolean>;
  /** The page is now as long as the walk: it goes where the visitor asked to when they opened the doors. */
  goOn: () => void;
  /** Lets some seconds go by, at each image of the scene. */
  advance: (elapsed: number) => void;
}

// In stops from the street. The camera goes through the doors a little before.
const INSIDE = 0.95;
// In screens past the till.
const TICKET_COMES = 0.05;
/** The top of the ticket is then near the top of the screen. */
const TICKET_IN_VIEW = 0.9;

export function createWalk(onChange: () => void): Walk {
  const isInside = createObservable(false);
  const isTicketOut = createObservable(false);
  const change = () => {
    isInside.set(place() >= INSIDE);
    onChange();
  };
  const { askToScroll, ...itinerary } = createItinerary(STOP_LINE, change);
  const { isOpen, doorsOpening, ...entrance } = createEntrance(itinerary);
  const place = () => entrance.placeOnTheWay() ?? itinerary.place();
  const followScroll = (scrolled: number) => {
    const reached = isOpen.get() ? scrolled : Math.min(scrolled, DOORSTEP);
    isTicketOut.set(reached > WALK_LENGTH + TICKET_COMES);
    itinerary.followScroll(reached);
  };
  const goTo = (stop: Stop) => {
    if (isOpen.get() || stop === 'street') return itinerary.goTo(stop);
    entrance.walkFrom(itinerary.place());
    entrance.openTowards(STOP_LINE.scrollTo(stop));
    change();
  };

  return {
    ...itinerary,
    place,
    startAt: followScroll,
    followScroll,
    goTo,
    isOpen,
    doorsOpening,
    enter: () => goTo(FIRST_FRIDGE),
    isInside,
    goToTicket: () => (isOpen.get() ? askToScroll : entrance.openTowards)(WALK_LENGTH + TICKET_IN_VIEW),
    isTicketOut,
    goOn: () => entrance.goOn(askToScroll),
    advance: (elapsed) => {
      // Why: the page may have been scrolled further while the visitor walked in.
      if (entrance.advance(elapsed)) change();
    },
  };
}
