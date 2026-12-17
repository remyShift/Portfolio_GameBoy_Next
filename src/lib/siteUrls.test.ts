import { describe, expect, it } from 'vitest';
import { pageUrl, sitemapPages, translatedHomes } from './siteUrls';

const SITE = 'https://www.remy-shift.dev';

describe('the address given to the rest of the web', () => {
  it('names the language and the page, in both languages', () => {
    expect(pageUrl('wheel', 'en')).toBe(`${SITE}/en`);
    expect(pageUrl('door-to-door', 'fr')).toBe(`${SITE}/fr/door-to-door`);
  });
});

describe('the translations of the home page', () => {
  it('are one for each language, and the bare address for who reads neither: the site chooses there', () => {
    expect(translatedHomes()).toEqual({ fr: `${SITE}/fr`, en: `${SITE}/en`, 'x-default': `${SITE}/` });
  });
});

describe('the pages given to search engines', () => {
  it('are the home page in both languages, and nothing else', () => {
    expect(sitemapPages().map(({ url }) => url)).toEqual([`${SITE}/fr`, `${SITE}/en`]);
  });

  it('each point to their translations', () => {
    for (const { alternates } of sitemapPages()) expect(alternates.languages).toEqual(translatedHomes());
  });
});
