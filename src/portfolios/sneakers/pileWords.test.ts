import { describe, expect, it } from 'vitest';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { MEASURED_STEPS } from './gaugeCursor';
import { pileWordsIn } from './pileWords';

const UNBREAKABLE = '\u00a0';

describe('the boxes of the pile', () => {
  const { boxes } = pileWordsIn('fr');

  it('hold one project each, the latest at the top', () => {
    expect(boxes.map(({ name }) => name)).toEqual(['Kasten', "Oli's Lab", 'KicksFolio', "Drum'n Learn", 'Enigma']);
    expect(boxes).toHaveLength(Object.keys(PROJECTS).length);
  });

  it('take the years of their project as their size', () => {
    expect(boxes.map(({ size }) => size)).toEqual(['26', '25-26', '25', '24', '23-24']);
  });
});

describe.each(routing.locales)('the labels of the boxes in %s', (locale) => {
  const { boxes } = pileWordsIn(locale);

  it('wear what each project is made of as its colourway', () => {
    expect(boxes.map(({ colourway }) => colourway)).toEqual([
      'Next.js, React, TypeScript',
      'React, Next.js, TypeScript',
      'React Native, Supabase',
      'HTML, CSS, JS, Rails, SQL',
      'Lua',
    ]);
  });

  it('lead to each project that can still be seen, each by its own words', () => {
    const links = boxes.map(({ link }) => link);

    expect(links.map((link) => link?.url ?? null)).toEqual([
      PROJECTS.kasten.link,
      PROJECTS['e-commerce'].link,
      null,
      PROJECTS['drumn-learn'].link,
      PROJECTS.enigma.link,
    ]);
    const labels = links.flatMap((link) => link?.label ?? []);
    expect(new Set(labels).size).toBe(4);
  });

  it('tell a line and a story for each project', () => {
    for (const { line, story } of boxes) expect(story.length).toBeGreaterThan(line.length);
  });
});

describe('the words of the pile in French', () => {
  it('keep each mark with the word before it', () => {
    const kasten = pileWordsIn('fr').boxes.at(0);

    expect(kasten?.story).toContain(`bibliothèque${UNBREAKABLE}:`);
  });
});

describe('the steps of the gauge', () => {
  it('measure the career from its first step, each at its dates, without the projects that have a box', () => {
    const { steps } = pileWordsIn('fr');

    expect(steps.map(({ title, dates }) => [title, dates])).toEqual([
      ['Commercial chez Maximo', 'septembre 2020'],
      ['École 42, premier essai', 'septembre 2022'],
      ['École 42, deuxième essai', 'août 2023'],
      ['Ada Tech School', 'octobre 2023 - février 2024'],
      ['Le Wagon', 'octobre - décembre 2024'],
      ['Développeur chez Spash', 'janvier - juin 2025'],
      ["Mission chez Oli's Lab", 'septembre 2025 - décembre 2026'],
      ['Speaker à Lyon Craft', 'mai 2026'],
    ]);
  });

  it('name each step as the cursor of the gauge does', () => {
    expect(pileWordsIn('en').steps.map(({ id }) => id)).toEqual(MEASURED_STEPS);
  });

  it.each(routing.locales)('lead to the video of the talk, and nowhere else, in %s', (locale) => {
    const links = pileWordsIn(locale).steps.flatMap(({ link }) => link ?? []);

    expect(links.map(({ url }) => url)).toEqual([TALK_VIDEO_URL]);
  });
});

describe.each(routing.locales)('the empty box in %s', (locale) => {
  it('takes the year when Rémy is available as its size', () => {
    expect(pileWordsIn(locale).emptyBox.size).toBe('27');
    expect(pileWordsIn(locale, '2028-03-01').emptyBox.size).toBe('28');
  });

  it('says from when Rémy is available, and where to write', () => {
    const { text } = pileWordsIn(locale, '2099-03-01').emptyBox;

    expect(text).toMatch(/2099/);
    expect(text).toContain(EMAIL_ADDRESS);
    expect(text).not.toMatch(/\{\w+\}/);
  });

  it('keeps the address apart in what it says, to be selected whole', () => {
    const { text, textAroundTheAddress } = pileWordsIn(locale, '2099-03-01').emptyBox;
    const [before, after] = textAroundTheAddress;

    expect(`${before}${EMAIL_ADDRESS}${after}`).toBe(text);
    expect(before).toMatch(/2099/);
  });

  it('says that Rémy is available now, once the day has come', () => {
    const { text } = pileWordsIn(locale, '2020-01-01').emptyBox;

    expect(text).not.toMatch(/\d{4}/);
    expect(text).not.toMatch(/\{\w+\}/);
  });
});
