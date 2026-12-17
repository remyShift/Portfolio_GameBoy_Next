import { createListeners, type Listeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import type { Press } from '../buttons';
import type { ShownProject } from '../mountain/mountainScreen';
import { type Deck, DECK_AT_START, ejectCartridge, insertedIn, moveCartridges, pressCartridge } from './deck';
import { outcomeOf, type ProjectContent, type ProjectView, TITLE_SCREEN, withinPages } from './projectScreen';

export interface ProjectScreen {
  project: ShownProject;
  view: ProjectView;
}

/** The cartridges around the console, and the project of the one in its slot. */
export interface Cartridges {
  deck: Observed<Deck>;
  /** What the inserted cartridge shows, if there is one. */
  screen: Observed<ProjectScreen | null>;
  pressCartridge: (project: ShownProject) => void;
  eject: () => void;
  pressButton: (press: Press) => void;
  /** The texts have changed, and may have fewer pages. */
  stayWithinPages: () => void;
  /** Lets `elapsed` seconds pass for the cartridges that fly. */
  advance: (elapsed: number) => void;
  onOpenLink: Listeners<ShownProject>['listen'];
}

export function createCartridges(contentOf: (project: ShownProject) => ProjectContent): Cartridges {
  const deck = createObservable(DECK_AT_START);
  const screen = createObservable<ProjectScreen | null>(null);
  const links = createListeners<ShownProject>();

  const update = (changed: Deck) => {
    deck.set(changed);
    const project = insertedIn(changed);
    if (project !== (screen.get()?.project ?? null)) screen.set(project && { project, view: TITLE_SCREEN });
  };
  const eject = () => update(ejectCartridge(deck.get()));

  return {
    deck,
    screen,
    pressCartridge: (project) => update(pressCartridge(deck.get(), project)),
    eject,
    pressButton: ({ button, isRepeated }) => {
      if (isRepeated) return;
      const shown = screen.get();
      if (!shown) {
        if (button === 'b') eject();
        return;
      }

      const { view, request } = outcomeOf(shown.view, button, contentOf(shown.project));
      screen.set({ ...shown, view });
      if (request === 'open-link') links.tell(shown.project);
      if (request === 'eject') eject();
    },
    stayWithinPages: () => {
      const shown = screen.get();
      if (shown) screen.set({ ...shown, view: withinPages(shown.view, contentOf(shown.project)) });
    },
    advance: (elapsed) => update(moveCartridges(deck.get(), elapsed)),
    onOpenLink: links.listen,
  };
}
