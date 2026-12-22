import { describe, expect, it } from 'vitest';
import { PROJECTS } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { PRINTED_STEPS } from './shopWords';
import en from './words/en.json';
import fr from './words/fr.json';

const WORDS = { fr, en };
// Why: what fits under the product on a phone, almost without scrolling.
const STORY_LENGTH = { shortest: 200, longest: 300 };
const LONGEST_STEP = 165;
// Why: under a story, the link and the button that puts the product back stay side by side on a phone.
const LONGEST_SHORT_LINK = 12;

/** Every text with where it sits, as in products.kasten.kind. */
function textsOf(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    textsOf(child, path ? `${path}.${key}` : key),
  );
}

function placeholdersOf(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).toSorted();
}

describe('the words of the shop', () => {
  it('say the same things in both languages, with the same blanks to fill', () => {
    const french = new Map(textsOf(fr));

    expect([...french.keys()]).toEqual(textsOf(en).map(([path]) => path));
    for (const [path, text] of textsOf(en))
      expect(placeholdersOf(text), path).toEqual(placeholdersOf(french.get(path)!));
  });

  it('have a product for every project and a text for every step of the ticket', () => {
    expect(Object.keys(fr.products).toSorted()).toEqual(Object.keys(PROJECTS).toSorted());
    expect(Object.keys(fr.steps)).toEqual(PRINTED_STEPS);
  });
});

describe.each(routing.locales)('the words of the shop in %s', (locale) => {
  const words = WORDS[locale];

  it('leave no text empty', () => {
    for (const [path, text] of textsOf(words)) expect(text.trim(), path).not.toBe('');
  });

  it('write no date and no link, which come from the facts', () => {
    for (const [path, text] of textsOf(words)) expect(text, path).not.toMatch(/\b(19|20)\d\d\b|https?:|@/);
  });

  it('tell each project in a few lines', () => {
    for (const { story } of Object.values(words.products)) {
      expect(story.length, story).toBeGreaterThanOrEqual(STORY_LENGTH.shortest);
      expect(story.length, story).toBeLessThanOrEqual(STORY_LENGTH.longest);
    }
  });

  it('lead to a project in a few letters, taken from the whole name of the link', () => {
    for (const { label, shortLabel } of Object.values(words.links)) {
      expect(shortLabel.length, shortLabel).toBeLessThanOrEqual(LONGEST_SHORT_LINK);
      expect(label).toContain(shortLabel);
    }
  });

  it('keep each step of the ticket short', () => {
    for (const { text } of Object.values(words.steps)) expect(text.length, text).toBeLessThanOrEqual(LONGEST_STEP);
  });
});
