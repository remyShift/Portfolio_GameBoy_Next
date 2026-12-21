import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AVAILABLE_FROM, PROJECTS } from '@/content/facts';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/types/locale';
import { mountainCopyIn } from './copy';
import { SHOWN_PROJECTS } from './mountainScreen';
import { LINE_LENGTH } from './pages';

const COPIES = { fr: mountainCopyIn('fr'), en: mountainCopyIn('en') };

const copyOn = (moment: string, locale: Locale) => {
  vi.useFakeTimers({ now: new Date(moment) });
  const copy = mountainCopyIn(locale);
  vi.useRealTimers();
  return copy;
};

const COPIES_OVER_TIME = routing.locales.flatMap((locale) => [
  { locale, moment: 'before Rémy is available', copy: copyOn('2026-12-16', locale) },
  { locale, moment: 'since Rémy is available', copy: copyOn(AVAILABLE_FROM, locale) },
]);

describe.each(COPIES_OVER_TIME)('the copy of the mountain in $locale, $moment', ({ copy }) => {
  const entries = Object.entries(copy.entries);

  it('has something to read at every place', () => {
    expect(entries).toHaveLength(13);
    for (const [, { title, subtitle, pages }] of entries) {
      expect(title).toBeTruthy();
      expect(subtitle).toBeTruthy();
      expect(pages.flat().join('')).toBeTruthy();
    }
  });

  it.each(entries)('fits on the screen at %s', (_, { title, subtitle, pages }) => {
    for (const line of [title, subtitle, ...pages.flat()]) expect(line.length).toBeLessThanOrEqual(LINE_LENGTH);
  });

  it.each(SHOWN_PROJECTS)('tells the project %s on pages that fit on the screen', (project) => {
    const lines = copy.cartridges[project].flat();

    expect(lines.join('')).toBeTruthy();
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(LINE_LENGTH);
  });

  it.each(SHOWN_PROJECTS)('tells on one line what %s is made of', (project) => {
    expect(copy.stacks[project]).toBeTruthy();
    expect(copy.stacks[project].length).toBeLessThanOrEqual(LINE_LENGTH);
  });

  it('has a word for the link of each project that has one, and for no other', () => {
    const linked = SHOWN_PROJECTS.filter((project) => PROJECTS[project].link);

    expect(Object.keys(copy.links).toSorted()).toEqual(linked.toSorted());
    expect(Object.values(copy.links).every(Boolean)).toBe(true);
  });

  it('never turns a page for a single word', () => {
    const texts = [...Object.values(copy.entries).map(({ pages }) => pages), ...Object.values(copy.cartridges)];
    const lastPages = texts.map((pages) => pages.at(-1)?.join(' '));

    expect(lastPages.filter((page) => !page?.includes(' '))).toEqual([]);
  });

  it('has every sign, menu and project', () => {
    const words = [copy.signs, copy.menu, copy.projects].flatMap((group) => Object.values(group)).concat(copy.volvic);

    expect(words.every(Boolean)).toBe(true);
    expect(JSON.stringify(copy)).not.toMatch(/\{\w+\}/);
  });

  it('names the five projects, and the mission by its client', () => {
    expect(SHOWN_PROJECTS.map((project) => copy.projects[project])).toEqual([
      "Oli's Lab",
      'Kasten',
      'KicksFolio',
      "Drum'n Learn",
      'Enigma',
    ]);
    expect(copy.entries['e-commerce'].title).toContain(copy.projects['e-commerce']);
  });
});

describe('the dates of the mountain', () => {
  beforeEach(() => void vi.useFakeTimers({ now: new Date('2031-02-12') }));
  afterEach(() => void vi.useRealTimers());

  it('tells when Rémy is available, in the words of each language', () => {
    const french = mountainCopyIn('fr', '2031-03-01');

    expect(french.entries.summit.subtitle).toBe('1er mars 2031');
    expect(french.entries.summit.pages.flat().join(' ')).toContain('1er mars 2031');
    expect(french.years.summit).toBe('2031');
    expect(mountainCopyIn('en', '2031-03-01').entries.summit.subtitle).toBe('March 1, 2031');
  });

  it('tells that he is available now once the day has come', () => {
    vi.setSystemTime('2031-03-01');
    const { summit } = mountainCopyIn('fr', '2031-03-01').entries;

    expect(summit.subtitle).toBe('Maintenant');
    expect(summit.pages.flat().join(' ')).toContain('Je suis disponible maintenant');
    expect(mountainCopyIn('en', '2031-03-01').entries.summit.subtitle).toBe('Now');
  });

  it('tells a step of one month, and one of several', () => {
    expect(COPIES.fr.entries.talk.subtitle).toBe('05 / 2026');
    expect(COPIES.fr.entries.spash.subtitle).toBe('01 / 2025 - 06 / 2025');
    expect(COPIES.en.entries['e-commerce'].subtitle).toBe('09 / 2025 - 12 / 2026');
  });

  it('marks each step with the year it started', () => {
    expect(COPIES.en.years).toMatchObject({
      kasten: '2026',
      kicksfolio: '2025',
      talk: '2026',
      'le-wagon': '2024',
      maximo: '2020',
    });
  });
});
