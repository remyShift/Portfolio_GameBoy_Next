import { describe, expect, it } from 'vitest';
import { addressOnceIn, linkTo, linkToTheWheel, sameWheelIn } from './portfolioLinks';

describe('the links between the portfolios and the wheel', () => {
  it.each(['https://site.test/', 'https://site.test/fr', 'https://site.test/fr?portfolio=gameboy'])(
    'stay in the language of %s, and leave nothing else of its address',
    (address) => {
      const { pathname } = new URL(address);

      expect(new URL(linkTo('door-to-door'), address).href).toBe(`https://site.test${pathname}?portfolio=door-to-door`);
      expect(new URL(linkToTheWheel('gameboy'), address).href).toBe(`https://site.test${pathname}?leaving=gameboy`);
    },
  );
});

describe('the address once the visitor has gone into the portfolio under the wheel', () => {
  const LEFT = { pathname: '/fr', search: '?leaving=gameboy' };

  it('no longer brings the wheel back', () => {
    expect(addressOnceIn('door-to-door', LEFT, { isRemembered: true })).toBe('/fr');
  });

  it('names the portfolio when the browser refuses cookies, for a reload to find it', () => {
    expect(addressOnceIn('door-to-door', LEFT, { isRemembered: false })).toBe('/fr?portfolio=door-to-door');
  });

  it.each([true, false])('does not change on a first visit (remembered: %s)', (isRemembered) => {
    const firstVisit = { pathname: '/', search: '?utm_source=somewhere' };

    expect(addressOnceIn('gameboy', firstVisit, { isRemembered })).toBe('/?utm_source=somewhere');
  });
});

describe('the wheel in the other language', () => {
  it('names the language even when it is the one by default, for the site to remember it', () => {
    expect(sameWheelIn('en', '')).toBe('/en');
    expect(sameWheelIn('fr', '')).toBe('/fr');
  });

  it('is still the one of the portfolio that the visitor left: without it, that portfolio would open', () => {
    expect(sameWheelIn('fr', '?leaving=gameboy')).toBe('/fr?leaving=gameboy');
  });
});
