import { describe, expect, it } from 'vitest';
import { type CAREER, PROJECTS } from '@/content/facts';
import { routing } from '@/i18n/routing';
import en from './words/en.json';
import fr from './words/fr.json';

const WORDS = { fr, en };
/** What the pedometer measures, from the bottom of the pile. */
const STEPS: (keyof typeof CAREER)[] = [
  'maximo',
  'first-piscine',
  'second-piscine',
  'ada',
  'le-wagon',
  'spash',
  'e-commerce',
  'talk',
];
// Why: two lines of the label on a phone, and what fits under the pedometer without scrolling.
const LONGEST_LINE = 60;
const STORY_LENGTH = { shortest: 300, longest: 450 };
const LONGEST_STEP = 160;

/** Every text with where it sits, as in boxes.kasten.line. */
function textsOf(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    textsOf(child, path ? `${path}.${key}` : key),
  );
}

function placeholdersOf(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).toSorted();
}

describe('the words of the pile', () => {
  it('say the same things in both languages, with the same blanks to fill', () => {
    const french = new Map(textsOf(fr));

    expect([...french.keys()]).toEqual(textsOf(en).map(([path]) => path));
    for (const [path, text] of textsOf(en))
      expect(placeholdersOf(text), path).toEqual(placeholdersOf(french.get(path)!));
  });

  it('have a box for every project and a text for every step of the pedometer', () => {
    expect(Object.keys(fr.boxes).toSorted()).toEqual(Object.keys(PROJECTS).toSorted());
    expect(Object.keys(fr.steps)).toEqual(STEPS);
  });
});

describe.each(routing.locales)('the words of the pile in %s', (locale) => {
  const words = WORDS[locale];

  it('leave no text empty', () => {
    for (const [path, text] of textsOf(words)) expect(text.trim(), path).not.toBe('');
  });

  it('write no date and no link, which come from the facts', () => {
    for (const [path, text] of textsOf(words)) expect(text, path).not.toMatch(/\b(19|20)\d\d\b|https?:|@/);
  });

  it('fit every line on a label', () => {
    const lines = [...Object.values(words.boxes), words.emptyBox].map(({ line }) => line);

    for (const line of lines) expect(line.length, line).toBeLessThanOrEqual(LONGEST_LINE);
  });

  it('tell the story of each project in a box', () => {
    for (const { story } of Object.values(words.boxes)) {
      expect(story.length, story).toBeGreaterThanOrEqual(STORY_LENGTH.shortest);
      expect(story.length, story).toBeLessThanOrEqual(STORY_LENGTH.longest);
    }
  });

  it('keep each step of the pedometer short', () => {
    for (const { text } of Object.values(words.steps)) expect(text.length, text).toBeLessThanOrEqual(LONGEST_STEP);
  });

  it('say in the empty box when Rémy is available, and where to write', () => {
    expect(placeholdersOf(words.emptyBox.text)).toEqual(['{address}', '{availability}']);
    expect(placeholdersOf(words.controls.open)).toEqual(['{name}']);
  });
});
