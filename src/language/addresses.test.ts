import { describe, expect, it } from 'vitest';
import { addressIn } from './addresses';

describe('the address of the page in another language', () => {
  it.each([
    { pathname: '/fr', address: '/en' },
    { pathname: '/fr/gameboy', address: '/en/gameboy' },
    { pathname: '/en/door-to-door', address: '/en/door-to-door' },
  ])('is the one of the same page: $address from $pathname', ({ pathname, address }) => {
    expect(addressIn('en', { pathname, search: '', hash: '' })).toBe(address);
  });

  it('keeps the rest', () => {
    const address = { pathname: '/en/gameboy', search: '?utm_source=mail', hash: '#top' };

    expect(addressIn('fr', address)).toBe('/fr/gameboy?utm_source=mail#top');
  });
});
