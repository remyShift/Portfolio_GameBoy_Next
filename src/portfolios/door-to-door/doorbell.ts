import { createObservable, type Observed } from '@/scene/observable';
import { CLOSED_DOORS, type Doors, doorsAfter } from './doors';
import type { Floor } from './looks';
import { visitAfter } from './visit';

/** How a visit ended: in front of an open door, or of one that was slammed. */
export interface Answer {
  floor: Floor;
  isOpen: boolean;
}

/** The bells of the building, and the doors that open when they ring. */
export interface Doorbell {
  answer: Observed<Answer | null>;
  /** Rings at a door as soon as the character is there. Closes it when it is already open. */
  ring: (floor: Floor) => void;
  /** Lets go of the door, or of the idea to ring, unless the character stays at it. There is no door on the stairs. */
  leaveUnless: (door: Floor | null) => void;
  /** How many times the door was slammed since the character rang. */
  refusals: Observed<number>;
  isRinging: () => boolean;
  /** How hard the wall still shakes after a door was slammed, from 1 to 0. */
  jolt: () => number;
  openingOf: (floor: Floor) => number;
  /** How close the visitor is to a door, from 0 for the whole landing to 1 to read what is said there. */
  closenessTo: (floor: Floor) => number;
  /** Lets some seconds go by. */
  advance: (elapsed: number, canRingAt: (floor: Floor) => boolean) => void;
  isAtRest: () => boolean;
}

/** A visit from the moment it is asked for. It starts once the character is at the door. */
interface Errand {
  floor: Floor;
  seconds: number;
  hasStarted: boolean;
}

export function createDoorbell(): Doorbell {
  const answer = createObservable<Answer | null>(null);
  const refusals = createObservable(0);
  let doors: Doors = CLOSED_DOORS;
  let errand: Errand | null = null;

  const visit = () => (errand?.hasStarted ? visitAfter(errand.seconds, errand.floor) : null);
  const startOver = (next: Errand | null) => {
    errand = next;
    answer.set(null);
    refusals.set(0);
  };

  return {
    answer,
    refusals,
    ring: (floor) => {
      const isAsked = errand?.floor === floor;
      const answered = answer.get();
      if (isAsked && !answered) return;
      startOver(isAsked && answered?.isOpen ? null : { floor, seconds: 0, hasStarted: false });
    },
    leaveUnless: (door) => {
      if (errand && errand.floor !== door) startOver(null);
    },
    isRinging: () => visit()?.isRinging ?? false,
    jolt: () => visit()?.jolt ?? 0,
    openingOf: (floor) => doors.get(floor)?.opening ?? 0,
    closenessTo: (floor) => doors.get(floor)?.closeness ?? 0,
    advance: (elapsed, canRingAt) => {
      if (errand) errand = errandAfter(errand, elapsed, canRingAt);
      const current = visit();
      if (current) refusals.set(current.refusals);
      if (errand && current?.isOver && !answer.get()) answer.set({ floor: errand.floor, isOpen: current.opening > 0 });
      doors = doorsAfter(doors, errand && current && { ...current, floor: errand.floor }, elapsed);
    },
    isAtRest: () =>
      (errand === null || answer.get() !== null) && [...doors.keys()].every((open) => open === errand?.floor),
  };
}

function errandAfter(errand: Errand, elapsed: number, canRingAt: (floor: Floor) => boolean): Errand {
  if (errand.hasStarted) return { ...errand, seconds: errand.seconds + elapsed };
  return { ...errand, hasStarted: canRingAt(errand.floor) };
}
