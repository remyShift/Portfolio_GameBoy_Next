import { describe, expect, it } from 'vitest';
import { addressOf, pageAt } from './addresses';

const ADDRESSES = [
  { page: 'wheel', locale: 'fr', address: '/fr' },
  { page: 'wheel', locale: 'en', address: '/en' },
  { page: 'gameboy', locale: 'fr', address: '/fr/gameboy' },
  { page: 'door-to-door', locale: 'en', address: '/en/door-to-door' },
  { page: 'sneakers', locale: 'fr', address: '/fr/sneakers' },
  { page: 'sneakers', locale: 'en', address: '/en/sneakers' },
  { page: 'shift24', locale: 'fr', address: '/fr/shift24' },
  { page: 'shift24', locale: 'en', address: '/en/shift24' },
] as const;

describe('the address of a page', () => {
  it.each(ADDRESSES)('is $address for $page in $locale', ({ page, locale, address }) => {
    expect(addressOf(page, locale)).toBe(address);
  });

  it('can leave the language out, for the site to choose it', () => {
    expect(addressOf('wheel')).toBe('/');
    expect(addressOf('gameboy')).toBe('/gameboy');
  });
});

describe('the page at an address', () => {
  it.each(ADDRESSES)('is $page at $address', ({ page, address }) => {
    expect(pageAt(address)).toBe(page);
  });

  it.each([
    { written: '/', page: 'wheel' },
    { written: '/gameboy', page: 'gameboy' },
    { written: '/Fr', page: 'wheel' },
    { written: '/fr/door%2Dto%2Ddoor', page: 'door-to-door' },
  ])('is $page at $written, for the site to lead to its whole address', ({ written, page }) => {
    expect(pageAt(written)).toBe(page);
  });

  it.each([
    '/nope',
    '/fr/nope',
    '/de',
    '/de/gameboy',
    '/fr/gameboy/nope',
    '/wheel',
    '/fr/wheel',
    '/français',
    '/%E0%A4%A',
  ])('is nothing at %s', (pathname) => {
    expect(pageAt(pathname)).toBeUndefined();
  });
});
