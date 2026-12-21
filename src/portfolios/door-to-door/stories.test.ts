import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { FLOORS } from './looks';
import { storiesIn } from './stories';
import { VOLVIC_BED } from './volvic';
import en from './words/en.json';
import fr from './words/fr.json';

const STORIES = { fr: storiesIn('fr'), en: storiesIn('en') };
const UNBREAKABLE = ' ';

describe('the words of the doors', () => {
  it('are there for every floor, and say the same things in both languages', () => {
    expect(Object.keys(fr.floors)).toEqual(FLOORS);
    expect(Object.keys(en.floors)).toEqual(FLOORS);
    for (const floor of FLOORS) expect(en.floors[floor].story).toHaveLength(fr.floors[floor].story.length);
    expect(Object.keys(en.links)).toEqual(Object.keys(fr.links));
    expect(Object.keys(en.pictures)).toEqual(Object.keys(fr.pictures));
    expect(Object.keys(en.videos)).toEqual(Object.keys(fr.videos));
  });
});

describe.each(routing.locales)('the stories behind the doors in %s', (locale) => {
  const stories = STORIES[locale];

  it.each(FLOORS)('have a date, a hook and more to read at %s, but for the last door', (floor) => {
    const { dates, hook, paragraphs } = stories[floor];

    for (const words of [dates, hook, ...paragraphs]) expect(words).toBeTruthy();
    if (floor === 'your-place') expect(paragraphs).toEqual([]);
    else expect(paragraphs.join(' ').length).toBeGreaterThan(hook.length);
    expect(JSON.stringify(stories[floor])).not.toMatch(/\{\w+\}/);
  });

  it('lead to the projects and the talk that can be seen somewhere, each in its own words', () => {
    const links = FLOORS.flatMap((floor) => stories[floor].link ?? []);

    expect(links.map(({ url }) => url)).toEqual([
      PROJECTS.enigma.link,
      PROJECTS['drumn-learn'].link,
      PROJECTS['e-commerce'].link,
      TALK_VIDEO_URL,
      PROJECTS.kasten.link,
    ]);
    expect(new Set(links.map(({ label }) => label)).size).toBe(links.length);
  });

  it('show every project, by its video when it has one, and say what is on it', () => {
    const shown = FLOORS.flatMap((floor) => stories[floor].video ?? stories[floor].picture ?? []);

    expect(shown.map(({ address }) => address).toSorted()).toEqual(
      Object.values(PROJECTS)
        .map(({ image, video }) => video?.file ?? image)
        .toSorted(),
    );
    expect(shown.every(({ description }) => description)).toBe(true);
    expect(stories.kasten.picture).toBeNull();
  });

  it('tell what the projects are made of, and nothing for the other floors', () => {
    const made = FLOORS.filter((floor) => stories[floor].stack);

    expect(made).toEqual(['ada', 'le-wagon', 'kicksfolio', 'olis-lab', 'kasten']);
    expect(stories.kicksfolio.stack).toBe('React Native, Supabase');
  });

  it('name Volvic on the landing where he sleeps, and on no other', () => {
    const landings = FLOORS.filter((floor) => stories[floor].landing);

    expect(landings).toEqual([VOLVIC_BED.floor]);
    expect(stories[VOLVIC_BED.floor].landing).toContain('Volvic');
  });
});

describe('the dates of the stories', () => {
  beforeEach(() => void vi.useFakeTimers({ now: new Date('2031-02-12') }));
  afterEach(() => void vi.useRealTimers());

  it('come in the words of each language', () => {
    expect(STORIES.fr['olis-lab'].dates).toBe('septembre 2025 - décembre 2026');
    expect(STORIES.en['olis-lab'].dates).toBe('September 2025 - December 2026');
    expect(STORIES.fr['lyon-craft'].dates).toBe('mai 2026');
  });

  it('say a year once when it starts and ends there', () => {
    expect(STORIES.fr.spash.dates).toBe('janvier - juin 2025');
    expect(STORIES.en.spash.dates).toBe('January - June 2025');
  });

  it('tell both tries at School 42', () => {
    expect(STORIES.fr['school-42'].dates).toBe('septembre 2022 et août 2023');
    expect(STORIES.en['school-42'].dates).toBe('September 2022 and August 2023');
  });

  it('say at the last door when Rémy is available', () => {
    const { dates, hook } = storiesIn('fr', '2031-03-01')['your-place'];

    expect(dates).toBe('1er mars 2031');
    expect(hook).toContain('à partir du 1er mars 2031');
    expect(storiesIn('en', '2031-03-01')['your-place'].hook).toContain('from March 1, 2031');
  });

  it('say at the last door that he is available now once the day has come', () => {
    vi.setSystemTime('2031-03-01');
    const { dates, hook } = storiesIn('fr', '2031-03-01')['your-place'];

    expect(dates).toBe('Disponible maintenant');
    expect(hook).toContain('Je suis disponible maintenant');
    expect(storiesIn('en', '2031-03-01')['your-place'].dates).toBe('Available now');
  });
});

describe('the marks that French sets apart', () => {
  it('stay on the line of their word', () => {
    expect(STORIES.fr['lyon-craft'].hook).toContain(
      `talk${UNBREAKABLE}: «${UNBREAKABLE}Développeur par obstination${UNBREAKABLE}».`,
    );
  });
});
