import { type Floor, FLOORS } from './looks';

/** What is said about a floor, in the language of the visitor. */
export interface FloorCopy {
  /** Written on the plate of its door. */
  name: string;
  /** Its number and its name, for who does not see the building. */
  fullName: string;
  /** What its door does when it is pressed. */
  ring: string;
  /** What its door did when the character rang. */
  opened: string;
  slammed: string;
}

export type FloorsCopy = Record<Floor, FloorCopy>;

/** What is written or said once, whatever the floor. */
export interface StageLabels {
  /** The panel with a button for each floor. */
  panel: string;
  closeDoor: string;
  hint: string;
  /** What is heard each time a door is slammed. */
  refusal: string;
  invitation: InvitationLabels;
}

/** What can be done with the address that is behind the last door. */
export interface InvitationLabels {
  write: string;
  copy: string;
  copied: string;
}

export function writeEachFloor(write: (floor: Floor, number: number) => FloorCopy): FloorsCopy {
  const entries = FLOORS.map((floor, number) => [floor, write(floor, number)]);
  // Why: Object.fromEntries() forgets which keys it was given, and every floor is there.
  return Object.fromEntries(entries) as FloorsCopy;
}
