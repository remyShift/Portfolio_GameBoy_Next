import type { ProjectId } from '@/content/facts';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { SHUT, startClosing, startOpening } from '@/scene/opening';
import { doorAfter, type DoorOpening, isReadable } from './door';
import { FOGGED, type Glass, glassAfter, isClear, isFoggingUp, wipe } from './fog';
import { type Stop, STOP_LINE, WALK_LENGTH } from './stops';

/** A product out of its fridge, for those who tell its story. */
export interface ProductOut {
  project: ProjectId;
  isReadable: boolean;
  /** On its way back to its shelf. */
  isPutBack: boolean;
}

/** Where the visitor is in the shop, and what they ask of it. */
export interface Tour extends Omit<Walk, 'scrolledPlace' | 'askToScroll'>, Doors, Glasses {
  /** To the next stop. From the till, to the ticket. */
  goForward: () => void;
  goBack: () => void;
  goToTicket: () => void;
  /** Calls back each time something changes that the scene shows. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
}

/** The top of the ticket is then near the top of the screen. */
const TICKET_IN_VIEW = 0.9;

export function createTour(): Tour {
  const changes = createListeners<void>();
  const { askToScroll, scrolledPlace, ...walk } = createWalk(changes.tell);
  const doors = createDoors({ prefersLessMotion: walk.prefersLessMotion, onRequest: changes.tell });
  const glasses = createGlasses({ stop: walk.stop, opening: doors.opening, onWipe: changes.tell });
  // Why: the page does not scroll while a door is open, and the visit stays there.
  const isFree = () => doors.opening().phase === 'shut';
  const goTo = (stop: Stop) => {
    if (isFree()) walk.goTo(stop);
  };
  const goToTicket = () => {
    if (isFree()) askToScroll(WALK_LENGTH + TICKET_IN_VIEW);
  };

  return {
    ...walk,
    ...doors,
    ...glasses,
    openDoor: (project) => {
      if (!doors.isDrawn.get()) return;
      goTo(project);
      doors.openDoor(project);
    },
    goTo,
    goToTicket,
    goForward: () => {
      if (STOP_LINE.isAt(scrolledPlace(), 'till')) goToTicket();
      else goTo(STOP_LINE.after(scrolledPlace()));
    },
    goBack: () => goTo(STOP_LINE.before(scrolledPlace())),
    onChange: changes.listen,
  };
}

interface Walk extends Itinerary<Stop> {
  /** Whether the visitor has come in, in front of the fridges. On their way there, the doors of the shop slide first. */
  isInside: Observed<boolean>;
  /** Whether the ticket comes over the scene: what is written over the shop leaves it the screen. */
  isTicketOut: Observed<boolean>;
}

// In stops from the street. The camera goes through the sliding doors a little before.
const INSIDE = 0.95;
// In screens past the till.
const TICKET_COMES = 0.05;

/** From the street to the till, then on to the ticket. */
function createWalk(onChange: () => void): Walk {
  const isInside = createObservable(false);
  const isTicketOut = createObservable(false);
  const itinerary = createItinerary(STOP_LINE, () => {
    isInside.set(itinerary.place() >= INSIDE);
    onChange();
  });
  const followScroll = (scrolled: number) => {
    isTicketOut.set(scrolled > WALK_LENGTH + TICKET_COMES);
    itinerary.followScroll(scrolled);
  };
  return { ...itinerary, isInside, isTicketOut, startAt: followScroll, followScroll };
}

interface Doors {
  /** Whether the scene has drawn its first image. Before it, a door would open for ever: only the images move it. */
  isDrawn: Observed<boolean>;
  opening: () => DoorOpening;
  /** What can be read of the product that is out. Told only when it changes, not at each image. */
  productOut: Observed<ProductOut | null>;
  /** Opens a fridge and takes its product out, if the scene is there and no other one is open. */
  openDoor: (project: ProjectId) => void;
  /** Puts the product back and shuts the door. */
  closeDoor: () => void;
  /** Lets some seconds go by, at each image of the scene. */
  advance: (elapsed: number) => void;
}

interface DoorsMaking {
  prefersLessMotion: () => boolean;
  /** Each time the visitor opens a door or shuts it. */
  onRequest: () => void;
}

function createDoors({ prefersLessMotion, onRequest }: DoorsMaking): Doors {
  let opening: DoorOpening = SHUT;
  const isDrawn = createObservable(false);
  const productOut = createObservable<ProductOut | null>(null);
  const change = (next: DoorOpening) => {
    opening = next;
    const [told, now] = [productOut.get(), productOutDuring(opening)];
    if (told?.isReadable !== now?.isReadable || told?.isPutBack !== now?.isPutBack) productOut.set(now);
  };

  return {
    isDrawn,
    opening: () => opening,
    productOut,
    openDoor: (project) => {
      change(startOpening(opening, { project }));
      onRequest();
    },
    closeDoor: () => {
      change(startClosing(opening));
      onRequest();
    },
    advance: (elapsed) => {
      isDrawn.set(true);
      change(doorAfter(opening, elapsed, { prefersLessMotion: prefersLessMotion() }));
    },
  };
}

function productOutDuring(opening: DoorOpening): ProductOut | null {
  if (opening.phase === 'shut') return null;
  return { project: opening.project, isReadable: isReadable(opening), isPutBack: opening.phase === 'closing' };
}

interface Glasses {
  /** A hand goes this far on the glass of a fridge, in widths of the glass. */
  wipe: (project: ProjectId, distance: number) => void;
  /** Whether the product of the fridge in view can be seen. */
  isGlassClear: Observed<boolean>;
  /** The glass is painted again, with other words in its fog. */
  fogAgain: (project: ProjectId) => void;
  /** Lets some seconds go by on the glasses. Returns the fridges where the fog comes back. */
  letFogReturn: (elapsed: number) => ProjectId[];
}

interface GlassesMaking {
  stop: Observed<Stop>;
  opening: () => DoorOpening;
  onWipe: () => void;
}

function createGlasses({ stop, opening, onWipe }: GlassesMaking): Glasses {
  const glasses = new Map<Stop, Glass>();
  const glassOf = (fridge: Stop) => glasses.get(fridge) ?? FOGGED;
  const isGlassClear = createObservable(false);
  const look = () => isGlassClear.set(isClear(glassOf(stop.get())));
  stop.subscribe(look);

  return {
    isGlassClear,
    wipe: (project, distance) => {
      glasses.set(project, wipe(glassOf(project), distance));
      look();
      onWipe();
    },
    fogAgain: (project) => {
      glasses.set(project, FOGGED);
      look();
    },
    letFogReturn: (elapsed) => {
      const open = opening();
      const shut = PROJECTS_FROM_THE_LATEST.filter((project) => open.phase === 'shut' || open.project !== project);
      for (const project of shut) glasses.set(project, glassAfter(glassOf(project), elapsed));
      look();
      return shut.filter((project) => isFoggingUp(glassOf(project)));
    },
  };
}
