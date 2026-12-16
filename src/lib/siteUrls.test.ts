import { describe, expect, it } from 'vitest';
import { pageUrl, sitemapPages } from './siteUrls';

const ENGLISH_HOME = 'https://www.remy-shift.dev/';
const FRENCH_HOME = 'https://www.remy-shift.dev/fr';

describe('the address of a page', () => {
  it('has no language prefix in English, the default language', () => {
    expect(pageUrl('/', 'en')).toBe(ENGLISH_HOME);
  });

  it('is its own address in French, not the English one', () => {
    expect(pageUrl('/', 'fr')).toBe(FRENCH_HOME);
  });
});

describe('the pages given to search engines', () => {
  it('are the home page in both languages, and nothing else', () => {
    expect(sitemapPages().map(({ url }) => url)).toEqual([FRENCH_HOME, ENGLISH_HOME]);
  });

  it('each point to their translations', () => {
    for (const { alternates } of sitemapPages()) {
      expect(alternates.languages).toEqual({ fr: FRENCH_HOME, en: ENGLISH_HOME });
    }
  });
});
