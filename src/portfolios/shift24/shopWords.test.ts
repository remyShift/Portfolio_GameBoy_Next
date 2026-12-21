import { describe, expect, it } from 'vitest';
import { PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { shopWordsIn } from './shopWords';

const UNBREAKABLE = '\u00a0';

describe('the screen of the till', () => {
  it('counts the steps of the ticket, from the first year to the last', () => {
    expect(shopWordsIn('fr').till.steps).toBe('8 étapes, 2020 à 2026');
    expect(shopWordsIn('en').till.steps).toBe('8 steps, 2020 to 2026');
  });
});

describe('the products of the shop', () => {
  const { products } = shopWordsIn('fr');

  it('are the projects, one each, the latest by the door', () => {
    expect(products.map(({ name }) => name)).toEqual(['Kasten', "Oli's Lab", 'KicksFolio', "Drum'n Learn", 'Enigma']);
    expect(products).toHaveLength(Object.keys(PROJECTS).length);
  });

  it('say the years of their project', () => {
    expect(products.map(({ years }) => years)).toEqual(['2026', '2025-26', '2025', '2024', '2023-24']);
  });

  it('keep each mark with the word before it', () => {
    expect(products.at(0)?.story).toContain(`bibliothèque${UNBREAKABLE}:`);
  });
});

describe.each(routing.locales)('the products in %s', (locale) => {
  const { products } = shopWordsIn(locale);

  it('say what each project is made of', () => {
    expect(products.map(({ stacks }) => stacks)).toEqual([
      'Next.js, React, TypeScript',
      'React, Next.js, TypeScript',
      'React Native, Supabase',
      'HTML, CSS, JS, Rails, SQL',
      'Lua',
    ]);
  });

  it('lead to each project that can still be seen, each by its own words', () => {
    const links = products.map(({ link }) => link);

    expect(links.map((link) => link?.url ?? null)).toEqual([
      PROJECTS.kasten.link,
      PROJECTS['e-commerce'].link,
      null,
      PROJECTS['drumn-learn'].link,
      PROJECTS.enigma.link,
    ]);
    expect(new Set(links.flatMap((link) => link?.label ?? [])).size).toBe(4);
  });

  it('are named in Korean too', () => {
    for (const { koreanKind } of products) expect(koreanKind).toMatch(/^[\uac00-\ud7a3 ]+$/);
  });
});

describe('the ticket', () => {
  it('prints the career from its latest step, without the projects that have a fridge', () => {
    const { steps } = shopWordsIn('fr').ticket;

    expect(steps.map(({ title, years }) => [title, years])).toEqual([
      ['Speaker à Lyon Craft', '2026'],
      ["Mission chez Oli's Lab", '2025-26'],
      ['Développeur chez Spash', '2025'],
      ['Le Wagon', '2024'],
      ['Ada Tech School', '2023-24'],
      ['École 42, deuxième essai', '2023'],
      ['École 42, premier essai', '2022'],
      ['Commercial chez Maximo', '2020'],
    ]);
  });

  it.each(routing.locales)('leads to the video of the talk, and nowhere else, in %s', (locale) => {
    const links = shopWordsIn(locale).ticket.steps.flatMap(({ link }) => link ?? []);

    expect(links.map(({ url }) => url)).toEqual([TALK_VIDEO_URL]);
  });

  it.each(routing.locales)('says from when Rémy is available, in %s', (locale) => {
    const { availability } = shopWordsIn(locale, '2099-03-01').ticket;

    expect(availability).toMatch(/2099/);
    expect(availability).not.toMatch(/\{\w+\}/);
  });

  it.each(routing.locales)('says that Rémy is available now, once the day has come, in %s', (locale) => {
    const { availability } = shopWordsIn(locale, '2020-01-01').ticket;

    expect(availability).not.toMatch(/\d{4}|\{\w+\}/);
  });
});
