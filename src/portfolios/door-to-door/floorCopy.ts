import type { Floor } from './looks';
import type { Story } from './stories';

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
  story: Story;
}

export type FloorsCopy = Record<Floor, FloorCopy>;

/** What is written or said once, whatever the floor. */
export interface StageLabels {
  /** The button that unfolds the floors and the other language, where there is no room for the panel. */
  menu: string;
  /** The panel with a button for each floor. */
  panel: string;
  /** Leads to the same building in the other language, and is written in that language. */
  otherLanguage: string;
  /** Leads to the wheel and the other portfolios, named alike in every portfolio. */
  wheel: string;
  closeDoor: string;
  hint: string;
  /** Opens the sheet with the whole story of a floor, and closes it. */
  readMore: string;
  closeStory: string;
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
