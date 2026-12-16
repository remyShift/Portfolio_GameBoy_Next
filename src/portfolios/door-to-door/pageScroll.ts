import { type Floor, FLOORS } from './looks';

// In screens scrolled, like everything here. A stop in front of a door lasts long enough to land on it without aiming.
const STOP = 0.35;
const CLIMB = 0.65;
const FROM_DOOR_TO_DOOR = STOP + CLIMB;
const MIDDLE = 0.5;
const LAST_POSITION = FLOORS.length - 1;

export const PAGE_LENGTH = LAST_POSITION * FROM_DOOR_TO_DOOR + STOP;

/** Where the character has to be in the building, in floors, when the page is scrolled this far. */
export function positionAt(scrolled: number): number {
  const floor = Math.floor(scrolled / FROM_DOOR_TO_DOOR);
  const climbed = Math.max(scrolled - floor * FROM_DOOR_TO_DOOR - STOP, 0) / CLIMB;
  return Math.min(Math.max(floor + climbed, 0), LAST_POSITION);
}

/** How far to scroll to stand in front of the door of a floor. */
export function scrollToDoorOf(floor: Floor): number {
  return FLOORS.indexOf(floor) * FROM_DOOR_TO_DOOR + STOP * MIDDLE;
}
