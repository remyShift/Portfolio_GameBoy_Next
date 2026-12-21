import type { ProjectId } from '@/content/facts';
import { type Button, type Direction, isDirection } from '../buttons';
import { type Place, placeAfter } from './trail';

export const MENU = ['projects', 'career', 'about', 'contact', 'music', 'language', 'wheel', 'back'] as const;
/** The projects that this portfolio shows, in its own order. */
export const SHOWN_PROJECTS = [
  'e-commerce',
  'kasten',
  'kicksfolio',
  'drumn-learn',
  'enigma',
] as const satisfies readonly ProjectId[];

export type MenuChoice = (typeof MENU)[number];
export type ShownProject = (typeof SHOWN_PROJECTS)[number];
/** Every place has something to say, but the camp. */
export type ReadablePlace = Exclude<Place, 'camp'>;

export interface MenuView {
  kind: 'menu';
  choice: MenuChoice;
  isMusicOn: boolean;
}

export type View =
  | { kind: 'trail' }
  | { kind: 'reading'; page: number; isAddressCopied?: boolean }
  | MenuView
  | { kind: 'projects'; choice: ShownProject };

export interface MountainScreen {
  place: Place;
  view: View;
}

/** What the visitor asks for that happens outside the screen. */
export type MountainRequest =
  | { kind: 'watch-talk' }
  | { kind: 'write-email' }
  | { kind: 'change-language' }
  | { kind: 'leave-for-the-wheel' }
  | { kind: 'switch-music'; isOn: boolean }
  | { kind: 'open-project'; project: ShownProject };

export interface Outcome {
  screen: MountainScreen;
  request?: MountainRequest | undefined;
}

/** What the screen has to know of the rest of the console. */
export interface Surroundings {
  pageCount: (place: ReadablePlace) => number;
  isMusicOn: () => boolean;
}

const ON_THE_TRAIL: View = { kind: 'trail' };
const FIRST_PAGE: View = { kind: 'reading', page: 0 };
const LATEST_STEP = placeAfter('camp', 'down');
export const MOUNTAIN_AT_START: MountainScreen = { place: 'camp', view: ON_THE_TRAIL };

/** What a button does, depending on what the screen shows. */
export function outcomeOf(screen: MountainScreen, button: Button, { pageCount, isMusicOn }: Surroundings): Outcome {
  const { view } = screen;
  const menu: MenuView = { kind: 'menu', choice: 'projects', isMusicOn: isMusicOn() };
  if (button === 'start') return { screen: { ...screen, view: isListOpen(view) ? ON_THE_TRAIL : menu } };
  if (view.kind === 'trail') return { screen: onTheTrail(screen, button) };
  if (view.kind === 'reading') return whileReading(screen, view.page, { button, pageCount });
  if (view.kind === 'menu') return inTheMenu(screen, view, button);
  if (button === 'b') return { screen: { ...screen, view: menu } };
  return amongTheProjects(screen, view.choice, button);
}

/** What A does after the last page, apart from closing it. */
export function offerAt(place: Place): MountainRequest | undefined {
  if (place === 'talk') return { kind: 'watch-talk' };
  if (place === 'radio') return { kind: 'write-email' };
  return undefined;
}

function isListOpen({ kind }: View): boolean {
  return kind === 'menu' || kind === 'projects';
}

function onTheTrail(screen: MountainScreen, button: Button): MountainScreen {
  if (isDirection(button)) return { ...screen, place: placeAfter(screen.place, button) };
  if (button !== 'a') return screen;
  // Why: the camp has nothing to read, and a visitor who presses A there wants something to happen.
  return screen.place === 'camp' ? { ...screen, place: LATEST_STEP } : { ...screen, view: FIRST_PAGE };
}

interface Reading extends Pick<Surroundings, 'pageCount'> {
  button: Button;
}

function whileReading(screen: MountainScreen, page: number, { button, pageCount }: Reading): Outcome {
  const { place } = screen;
  const closed = { place, view: ON_THE_TRAIL };
  if (button === 'b' || place === 'camp') return { screen: closed };
  if (isDirection(button)) return { screen: readNext(screen, button) };
  if (button !== 'a') return { screen };
  if (page + 1 < pageCount(place)) return { screen: { place, view: { kind: 'reading', page: page + 1 } } };
  const request = offerAt(place);
  return { screen: request?.kind === 'write-email' ? screen : closed, request };
}

/** The radio once the address is copied. The visitor may have left it in the meantime. */
export function withAddressCopied(screen: MountainScreen): MountainScreen {
  if (screen.place !== 'radio' || screen.view.kind !== 'reading') return screen;
  return { ...screen, view: { ...screen.view, isAddressCopied: true } };
}

/** The same page, or the last one in a language that takes fewer of them. */
export function withinPages(screen: MountainScreen, pageCount: Surroundings['pageCount']): MountainScreen {
  const { place, view } = screen;
  if (place === 'camp' || view.kind !== 'reading' || view.page < pageCount(place)) return screen;
  return { place, view: { ...view, page: pageCount(place) - 1 } };
}

function readNext(screen: MountainScreen, direction: Direction): MountainScreen {
  const { place } = screen;
  if (place === 'tent' || place === 'radio') return screen;
  const next = placeAfter(place, direction);
  const readable = next === 'camp' ? placeAfter(next, direction) : next;
  return readable === place ? screen : { place: readable, view: FIRST_PAGE };
}

function inTheMenu(screen: MountainScreen, menu: MenuView, button: Button): Outcome {
  const { choice, isMusicOn } = menu;
  const closed = { ...screen, view: ON_THE_TRAIL };
  if (button === 'b') return { screen: closed };
  if (button !== 'a') return { screen: { ...screen, view: { ...menu, choice: choiceAfter(MENU, choice, button) } } };

  const outcomes: Record<MenuChoice, Outcome> = {
    projects: { screen: { ...screen, view: { kind: 'projects', choice: SHOWN_PROJECTS[0] } } },
    career: { screen: { place: LATEST_STEP, view: FIRST_PAGE } },
    about: { screen: { place: 'tent', view: FIRST_PAGE } },
    contact: { screen: { place: 'radio', view: FIRST_PAGE } },
    music: {
      screen: { ...screen, view: { ...menu, isMusicOn: !isMusicOn } },
      request: { kind: 'switch-music', isOn: !isMusicOn },
    },
    language: { screen, request: { kind: 'change-language' } },
    wheel: { screen: closed, request: { kind: 'leave-for-the-wheel' } },
    back: { screen: closed },
  };
  return outcomes[choice];
}

function amongTheProjects(screen: MountainScreen, choice: ShownProject, button: Button): Outcome {
  if (button === 'a') {
    return { screen: { ...screen, view: ON_THE_TRAIL }, request: { kind: 'open-project', project: choice } };
  }
  return { screen: { ...screen, view: { kind: 'projects', choice: choiceAfter(SHOWN_PROJECTS, choice, button) } } };
}

/** Up and down go round the list. */
function choiceAfter<Choice>(choices: readonly Choice[], choice: Choice, button: Button): Choice {
  const step = Number(button === 'down') - Number(button === 'up');
  return choices.at((choices.indexOf(choice) + step) % choices.length) ?? choice;
}
