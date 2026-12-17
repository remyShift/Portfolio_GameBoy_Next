import { describe, expect, it } from 'vitest';
import { addressIn, linkIn } from './addresses';

describe('the address of the page in a language', () => {
  it.each([
    { locale: 'fr', address: '/fr' },
    { locale: 'en', address: '/' },
  ] as const)('is the one that search engines know: $address for $locale', ({ locale, address }) => {
    expect(addressIn(locale, { search: '', hash: '' })).toBe(address);
  });

  it('keeps the rest, such as the portfolio for a browser that refuses cookies', () => {
    expect(addressIn('fr', { search: '?portfolio=door-to-door', hash: '#top' })).toBe('/fr?portfolio=door-to-door#top');
  });
});

describe('the link to the page in a language, for who opens it without JavaScript or in another tab', () => {
  it('names the language even when it is the one by default, for the site to remember it', () => {
    expect(linkIn('en', '')).toBe('/en');
    expect(linkIn('fr', '')).toBe('/fr');
  });

  it('keeps what the address has to say, such as the portfolio that a visitor leaves for the wheel', () => {
    expect(linkIn('fr', '?leaving=gameboy')).toBe('/fr?leaving=gameboy');
  });
});
