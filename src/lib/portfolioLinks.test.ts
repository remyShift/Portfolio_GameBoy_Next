import { describe, expect, it } from 'vitest';
import { addressOf, linkTo, linkToTheWheel, portfolioLeftIn, sameWheelIn } from './portfolioLinks';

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

describe('the portfolio that the visitor leaves for the wheel', () => {
  it('is named by the link that brought them', () => {
    expect(portfolioLeftIn('?leaving=door-to-door')).toBe('door-to-door');
  });

  it.each(['', '?utm_source=somewhere', '?leaving=village', '?leaving='])('is none of them for "%s"', (search) => {
    expect(portfolioLeftIn(search)).toBeUndefined();
  });
});

describe('the address where a reload finds a portfolio', () => {
  it('says nothing when the browser remembers it', () => {
    expect(addressOf('door-to-door', '/fr', { isRemembered: true })).toBe('/fr');
  });

  it('names it when the browser refuses cookies', () => {
    expect(addressOf('door-to-door', '/fr', { isRemembered: false })).toBe('/fr?portfolio=door-to-door');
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
