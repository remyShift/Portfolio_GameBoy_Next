import { describe, expect, it } from 'vitest';
import { breadcrumbOf, isKnownPage, isScrollableSection } from './navigation';

const HOME = { label: '@ACCUEIL', href: '/' };

describe('the breadcrumb', () => {
  it('is only the home page on the home page', () => {
    expect(breadcrumbOf('/', '@ACCUEIL')).toEqual([HOME]);
  });

  it('adds the page the visitor is on', () => {
    expect(breadcrumbOf('/about', '@ACCUEIL')).toEqual([HOME, { label: 'ABOUT', href: '/about' }]);
  });

  it('goes through each parent page', () => {
    expect(breadcrumbOf('/projects/fun-stats', '@ACCUEIL')).toEqual([
      HOME,
      { label: 'PROJECTS', href: '/projects' },
      { label: 'FUN-STATS', href: '/projects/fun-stats' },
    ]);
  });

  it('says 404 for the part that does not exist', () => {
    expect(breadcrumbOf('/projects/nope', '@ACCUEIL')).toEqual([
      HOME,
      { label: 'PROJECTS', href: '/projects' },
      { label: '404', href: '/projects/nope' },
    ]);
  });
});

describe('isKnownPage', () => {
  it.each(['/', '/about', '/projects/fun-stats'])('knows %s', (pathname) => {
    expect(isKnownPage(pathname)).toBe(true);
  });

  it.each(['/nope', '/projects/nope', '/proj'])('does not know %s', (pathname) => {
    expect(isKnownPage(pathname)).toBe(false);
  });
});

describe('isScrollableSection', () => {
  it('returns true for /projects', () => {
    expect(isScrollableSection('/projects')).toBe(true);
  });

  it('returns true for /about', () => {
    expect(isScrollableSection('/about')).toBe(true);
  });

  it('returns true for locale-prefixed /fr/projects', () => {
    expect(isScrollableSection('/fr/projects')).toBe(true);
  });

  it('returns true for locale-prefixed /en/about', () => {
    expect(isScrollableSection('/en/about')).toBe(true);
  });

  it('returns true for nested /projects/fun-stats', () => {
    expect(isScrollableSection('/projects/fun-stats')).toBe(true);
  });

  it('returns false for root /', () => {
    expect(isScrollableSection('/')).toBe(false);
  });

  it('returns false for /contact', () => {
    expect(isScrollableSection('/contact')).toBe(false);
  });

  it('returns false for empty pathname', () => {
    expect(isScrollableSection('')).toBe(false);
  });
});
