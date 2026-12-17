import { describe, expect, it } from 'vitest';
import { addressAfter, linkTo, linkToTheWheel, portfolioLeftIn, sameWheelIn } from './portfolioLinks';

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

describe('the address of a visitor who came back to the wheel', () => {
  const CAME_BACK = { pathname: '/fr', search: '?leaving=gameboy' };

  it('says nothing of it: a reload opens the portfolio that the browser remembers', () => {
    expect(addressAfter({ left: 'gameboy', isRemembered: true }, CAME_BACK)).toBe('/fr');
  });

  it('names the portfolio when the browser refuses cookies: the one that they leave, then the one that they enter', () => {
    const inFront = { pathname: '/fr', search: '?portfolio=gameboy' };

    expect(addressAfter({ left: 'gameboy', isRemembered: false }, CAME_BACK)).toBe('/fr?portfolio=gameboy');
    expect(addressAfter({ left: 'gameboy', entered: 'door-to-door', isRemembered: false }, inFront)).toBe(
      '/fr?portfolio=door-to-door',
    );
  });

  it.each([true, false])('does not change on a first visit (remembered: %s)', (isRemembered) => {
    const firstVisit = { pathname: '/', search: '?utm_source=somewhere' };

    expect(addressAfter({ left: undefined, isRemembered }, firstVisit)).toBe('/?utm_source=somewhere');
    expect(addressAfter({ left: undefined, entered: 'gameboy', isRemembered }, firstVisit)).toBe(
      '/?utm_source=somewhere',
    );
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
