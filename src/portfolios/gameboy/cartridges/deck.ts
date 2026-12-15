import { SHOWN_PROJECTS, type ShownProject } from '../mountain/mountainScreen';

/** The cartridges of the projects, around the console or on their way to its slot. */
export interface Deck {
  /** The one that goes to the slot, or is in it. */
  wanted: ShownProject | null;
  /** How far each one is on its way: 0 around the console, 1 in the slot. */
  travels: Readonly<Record<ShownProject, number>>;
}

const SECONDS_OF_TRAVEL = 1.1;
// From this far, a cartridge no longer stands between the slot and the next one.
const OUT_OF_THE_WAY = 0.45;

export const DECK_AT_START: Deck = {
  wanted: null,
  travels: { 'e-commerce': 0, kasten: 0, kicksfolio: 0, 'drumn-learn': 0, enigma: 0 },
};

/** Sends a cartridge to the slot, or takes it out once in. On its way in, a second press changes nothing. */
export function pressCartridge(deck: Deck, project: ShownProject): Deck {
  return { ...deck, wanted: insertedIn(deck) === project ? null : project };
}

export function ejectCartridge(deck: Deck): Deck {
  return deck.wanted ? { ...deck, wanted: null } : deck;
}

/** The project to show: nothing before its cartridge is all the way in. */
export function insertedIn({ wanted, travels }: Deck): ShownProject | null {
  return wanted && travels[wanted] === 1 ? wanted : null;
}

/** The cartridges `elapsed` seconds later. The slot takes one at a time: the next one waits for it to be free. */
export function moveCartridges(deck: Deck, elapsed: number): Deck {
  if (isDeckStill(deck)) return deck;
  const { wanted, travels } = deck;
  const step = elapsed / SECONDS_OF_TRAVEL;
  const moved = { ...travels };
  for (const project of SHOWN_PROJECTS) {
    if (project !== wanted) moved[project] = Math.max(travels[project] - step, 0);
  }
  const isSlotFree = SHOWN_PROJECTS.every((project) => project === wanted || moved[project] < OUT_OF_THE_WAY);
  if (wanted && isSlotFree) moved[wanted] = Math.min(travels[wanted] + step, 1);
  return { wanted, travels: moved };
}

export function isDeckStill({ wanted, travels }: Deck): boolean {
  return SHOWN_PROJECTS.every((project) => travels[project] === Number(project === wanted));
}
