import { AVAILABLE_FROM, CAREER, EMAIL_ADDRESS, type Period, PROJECTS, type Stack } from '@/content/facts';
import type { Locale } from '@/types/locale';
import { type MenuChoice, type ReadablePlace, SHOWN_PROJECTS, type ShownProject } from './mountainScreen';
import { type Page, pagesOf } from './pages';
import { type CareerStep, TRAIL } from './trail';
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
  menu: Record<MenuChoice | 'title', string>;
  projects: Record<ShownProject | 'title', string>;
  /** What each project says once its cartridge is in. */
  cartridges: Record<ShownProject, Page[]>;
  /** What each project is made of, on one line. */
  stacks: Record<ShownProject, string>;
  /** Where the link of a project goes, in a word. Some have none. */
  links: Partial<Record<ShownProject, string>>;
  signs: Words['signs'];
}

type Words = typeof en;

const WORDS: Record<Locale, Words> = { en, fr };
const STACK_NAMES: Record<Stack, string> = {
  css: 'CSS',
  html: 'HTML',
  js: 'JS',
  lua: 'Lua',
  next: 'Next.js',
  rails: 'Rails',
  react: 'React',
  'react-native': 'React Native',
  sql: 'SQL',
  supabase: 'Supabase',
  ts: 'TypeScript',
};
const CAREER_STEPS = TRAIL.filter((stop) => stop !== 'summit' && stop !== 'camp');
const READABLE_PLACES: readonly ReadablePlace[] = ['summit', 'tent', 'radio', ...CAREER_STEPS];

export function mountainCopyIn(locale: Locale, availableFrom = AVAILABLE_FROM): MountainCopy {
  const words = WORDS[locale];
  const availability = longDateIn(locale, availableFrom);
  const entryOf = (place: ReadablePlace): Entry => ({
    title: words.entries[place].title,
    subtitle: subtitleOf(place, availability),
    pages: pagesOf(words.entries[place].text.replace('{date}', availability)),
  });

  return {
    entries: recordOf(READABLE_PLACES, entryOf),
    years: { ...recordOf(CAREER_STEPS, (step) => yearOf(CAREER[step].from)), summit: yearOf(availableFrom) },
    menu: words.menu,
    projects: words.projects,
    cartridges: recordOf(SHOWN_PROJECTS, (project) => pagesOf(words.cartridges[project])),
    stacks: recordOf(SHOWN_PROJECTS, (project) =>
      PROJECTS[project].stacks.map((stack) => STACK_NAMES[stack]).join(', '),
    ),
    links: words.links,
    signs: words.signs,
  };
}

function subtitleOf(place: ReadablePlace, availability: string): string {
  if (place === 'summit') return availability;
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

function longDateIn(locale: Locale, date: string): string {
  const written = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  // Why: French says "1er janvier", which Intl does not know.
  return locale === 'fr' ? written.replace(/^1 /, '1er ') : written;
}

function recordOf<Key extends string, Value>(keys: readonly Key[], valueOf: (key: Key) => Value): Record<Key, Value> {
  // Why: Object.fromEntries forgets which keys it was given.
  return Object.fromEntries(keys.map((key) => [key, valueOf(key)])) as Record<Key, Value>;
}
