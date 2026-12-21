import { AVAILABLE_FROM, CAREER, EMAIL_ADDRESS, type Period, PROJECTS } from '@/content/facts';
import { sayAvailability } from '@/content/availability';
import { nameStacks } from '@/content/stackNames';
import type { Locale } from '@/types/locale';
import { type MenuChoice, type ReadablePlace, SHOWN_PROJECTS, type ShownProject } from './mountainScreen';
import { type Page, pagesOf } from './pages';
import { CAREER_STEPS, type CareerStep } from './trail';
import en from './words/en.json';
import fr from './words/fr.json';

export interface Entry {
  title: string;
  subtitle: string;
  pages: Page[];
}

/** Every word that the mountain shows or says, in one language. */
export interface MountainCopy {
  entries: Record<ReadablePlace, Entry>;
  years: Record<CareerStep | 'summit', string>;
  menu: Record<MenuChoice | 'music-off' | 'title', string>;
  projects: Record<ShownProject | 'title', string>;
  /** What each project says once its cartridge is in. */
  cartridges: Record<ShownProject, Page[]>;
  /** What each project is made of, on one line. */
  stacks: Record<ShownProject, string>;
  /** Where the link of a project goes, in a word. Some have none. */
  links: Partial<Record<ShownProject, string>>;
  signs: Words['signs'];
  /** The cat of Rémy, who naps by the tent at the camp. */
  volvic: string;
}

type Words = typeof en;

const WORDS: Record<Locale, Words> = { en, fr };
const READABLE_PLACES: readonly ReadablePlace[] = ['summit', 'tent', 'radio', ...CAREER_STEPS];

export function mountainCopyIn(locale: Locale, availableFrom = AVAILABLE_FROM): MountainCopy {
  const words = WORDS[locale];
  const availability = sayAvailability(words.availability, { locale, availableFrom });
  const entryOf = (place: ReadablePlace): Entry => ({
    title: words.entries[place].title,
    subtitle: subtitleOf(place, availability.when),
    pages: pagesOf(words.entries[place].text.replace('{availability}', availability.text)),
  });

  return {
    entries: recordOf(READABLE_PLACES, entryOf),
    years: { ...recordOf(CAREER_STEPS, (step) => yearOf(CAREER[step].from)), summit: yearOf(availableFrom) },
    menu: words.menu,
    projects: words.projects,
    cartridges: recordOf(SHOWN_PROJECTS, (project) => pagesOf(words.cartridges[project])),
    stacks: recordOf(SHOWN_PROJECTS, (project) => nameStacks(PROJECTS[project].stacks)),
    links: words.links,
    signs: words.signs,
    volvic: words.volvic,
  };
}

function subtitleOf(place: ReadablePlace, available: string): string {
  if (place === 'summit') return available;
  if (place === 'tent') return 'Rémy Cassagne';
  if (place === 'radio') return EMAIL_ADDRESS;
  return periodOf(CAREER[place]);
}

function periodOf({ from, until }: Period): string {
  return until ? `${monthOf(from)} - ${monthOf(until)}` : monthOf(from);
}

function monthOf(month: string): string {
  return month.split('-').toReversed().join(' / ');
}

function yearOf(date: string): string {
  return date.split('-')[0] ?? date;
}

function recordOf<Key extends string, Value>(keys: readonly Key[], valueOf: (key: Key) => Value): Record<Key, Value> {
  // Why: Object.fromEntries forgets which keys it was given.
  return Object.fromEntries(keys.map((key) => [key, valueOf(key)])) as Record<Key, Value>;
}
