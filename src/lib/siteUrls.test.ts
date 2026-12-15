import { describe, expect, it } from 'vitest';
import { VALID_PATHS } from '@/constants/validPaths';
import { routing } from '@/i18n/routing';
import { pageUrl, sitemapPages } from './siteUrls';

describe('the address of a page', () => {
  it('has no language prefix in English, the default language', () => {
    expect(pageUrl('/about', 'en')).toBe('https://www.remy-shift.dev/about');
  });

  it('is its own address in French, not the English one', () => {
    expect(pageUrl('/about', 'fr')).toBe('https://www.remy-shift.dev/fr/about');
  });
});

describe('the pages given to search engines', () => {
  const addresses = sitemapPages().map(({ url }) => url);

  it('are there in both languages', () => {
    expect(addresses).toContain('https://www.remy-shift.dev/projects');
    expect(addresses).toContain('https://www.remy-shift.dev/fr/projects');
  });

  it('are every page of the site, once', () => {
    expect(new Set(addresses).size).toBe(addresses.length);
    expect(addresses).toHaveLength(VALID_PATHS.length * routing.locales.length);
  });

  it('each point to their translations', () => {
    const french = sitemapPages().find(({ url }) => url === 'https://www.remy-shift.dev/fr/about');
    expect(french?.alternates.languages).toEqual({
      fr: 'https://www.remy-shift.dev/fr/about',
      en: 'https://www.remy-shift.dev/about',
    });
  });
});
