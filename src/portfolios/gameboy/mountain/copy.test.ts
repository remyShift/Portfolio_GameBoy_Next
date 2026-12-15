import { describe, expect, it } from 'vitest';
import { routing } from '@/i18n/routing';
import { mountainCopyIn } from './copy';
import { SHOWN_PROJECTS } from './mountainScreen';
import { LINE_LENGTH } from './pages';

const COPIES = { fr: mountainCopyIn('fr'), en: mountainCopyIn('en') };

describe.each(routing.locales)('the copy of the mountain in %s', (locale) => {
  const copy = COPIES[locale];
  const entries = Object.entries(copy.entries);

  it('has something to read at every place', () => {
    expect(entries).toHaveLength(11);
    for (const [, { title, subtitle, pages }] of entries) {
      expect(title).toBeTruthy();
      expect(subtitle).toBeTruthy();
      expect(pages.flat().join('')).toBeTruthy();
    }
  });

  it.each(entries)('fits on the screen at %s', (_, { title, subtitle, pages }) => {
    for (const line of [title, subtitle, ...pages.flat()]) expect(line.length).toBeLessThanOrEqual(LINE_LENGTH);
  });

  it('has every sign, menu and project', () => {
    const words = [copy.signs, copy.menu, copy.projects].flatMap((group) => Object.values(group));

    expect(words.every(Boolean)).toBe(true);
    expect(JSON.stringify(copy)).not.toMatch(/\{(date|month)\}/);
  });

  it('names the five projects, the mission without its client', () => {
    expect(SHOWN_PROJECTS.map((project) => copy.projects[project])).toEqual([
      expect.stringMatching(/^(Mission e-commerce|E-commerce mission)$/),
      'Kasten',
      'KicksFolio',
      "Drum'n Learn",
      'Enigma',
    ]);
    expect(copy.entries['e-commerce'].title).toBe(copy.projects['e-commerce']);
  });
});

describe('the dates of the mountain', () => {
  it('tells when Rémy is available, in the words of each language', () => {
    const french = mountainCopyIn('fr', '2031-03-01');

    expect(french.entries.summit.subtitle).toBe('1er mars 2031');
    expect(french.entries.summit.pages.flat().join(' ')).toContain('1er mars 2031');
    expect(french.years.summit).toBe('2031');
    expect(mountainCopyIn('en', '2031-03-01').entries.summit.subtitle).toBe('March 1, 2031');
  });

  it('tells a step of one month, of several, and one that goes on', () => {
    expect(COPIES.fr.entries.talk.subtitle).toBe('05 / 2026');
    expect(COPIES.fr.entries.spash.subtitle).toBe('01 / 2025 - 06 / 2025');
    expect(COPIES.fr.entries['e-commerce'].subtitle).toBe('Depuis 10 / 2025');
    expect(COPIES.en.entries['e-commerce'].subtitle).toBe('Since 10 / 2025');
  });

  it('marks each step with the year it started', () => {
    expect(COPIES.en.years).toMatchObject({ talk: '2026', 'le-wagon': '2024', maximo: '2020' });
  });
});
