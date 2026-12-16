import { describe, expect, it } from 'vitest';
import { answerTo, drawPortfolio, PORTFOLIOS } from './portfolioChoice';

const FIRST_VISIT = {
  pathname: '/',
  asked: null,
  left: null,
  remembered: undefined,
  isSomeoneWatching: true,
  chance: 0,
};

describe('a draw', () => {
  it('never gives the portfolio that the visitor has just had', () => {
    const chances = [0, 0.3, 0.5, 0.7, 0.999];

    for (const left of PORTFOLIOS) {
      expect(chances.map((chance) => drawPortfolio(chance, left))).not.toContain(left);
    }
  });
});

describe('a first visit', () => {
  it('draws a portfolio, shown under the wheel, and remembers nothing until the visitor goes in', () => {
    expect(answerTo(FIRST_VISIT)).toEqual({
      kind: 'home',
      portfolio: 'gameboy',
      innerRoute: '/en/gameboy/wheel',
      isToRemember: false,
      canBeKept: false,
    });
  });

  it('gives each portfolio the same chance', () => {
    const draws = [0, 0.25, 0.49, 0.5, 0.75, 0.999].map((chance) => answerTo({ ...FIRST_VISIT, chance }));

    expect(draws.map((answer) => answer.kind === 'home' && answer.portfolio)).toEqual([
      'gameboy',
      'gameboy',
      'gameboy',
      'door-to-door',
      'door-to-door',
      'door-to-door',
    ]);
  });

  it('draws nothing when nobody is watching, and shows the GameBoy', () => {
    expect(answerTo({ ...FIRST_VISIT, isSomeoneWatching: false, chance: 0.9 })).toEqual({
      kind: 'home',
      portfolio: 'gameboy',
      innerRoute: null,
      isToRemember: false,
      canBeKept: true,
    });
  });
});

describe('a visitor who leaves a portfolio for the wheel', () => {
  const LEAVING = { ...FIRST_VISIT, left: 'gameboy', remembered: 'gameboy' };

  it('finds another one under the wheel, and keeps the old one until they go in', () => {
    expect(answerTo(LEAVING)).toEqual({
      kind: 'home',
      portfolio: 'door-to-door',
      innerRoute: '/en/door-to-door/wheel',
      isToRemember: false,
      canBeKept: false,
    });
  });

  it.each(PORTFOLIOS)('never gets %s again at the first spin', (left) => {
    const draws = [0, 0.3, 0.6, 0.999].map((chance) => answerTo({ ...LEAVING, left, remembered: left, chance }));

    expect(draws.map((answer) => answer.kind === 'home' && answer.portfolio)).not.toContain(left);
  });

  it('keeps their language', () => {
    expect(answerTo({ ...LEAVING, pathname: '/fr' })).toMatchObject({ innerRoute: '/fr/door-to-door/wheel' });
  });

  it('gets the wheel too when the browser remembers nothing', () => {
    expect(answerTo({ ...LEAVING, remembered: undefined })).toMatchObject({ innerRoute: '/en/door-to-door/wheel' });
  });

  it('stays in their portfolio when what they leave does not exist', () => {
    expect(answerTo({ ...LEAVING, left: 'village' })).toMatchObject({ portfolio: 'gameboy', innerRoute: null });
  });

  it('is not a robot that follows the link: it gets the GameBoy', () => {
    const answer = answerTo({ ...LEAVING, remembered: undefined, isSomeoneWatching: false });

    expect(answer).toMatchObject({ portfolio: 'gameboy', innerRoute: null });
  });
});

describe('the home page', () => {
  it('is the portfolio that the visitor chose before', () => {
    const answer = answerTo({ ...FIRST_VISIT, remembered: 'door-to-door' });

    expect(answer).toMatchObject({ portfolio: 'door-to-door', isToRemember: false, canBeKept: true });
  });

  it.each(['', 'village', 'Door-To-Door', 'constructor', '%E0%A4%A'])(
    'is drawn again when what was remembered is damaged: "%s"',
    (remembered) => {
      expect(answerTo({ ...FIRST_VISIT, remembered })).toEqual(answerTo(FIRST_VISIT));
    },
  );

  it.each([
    { asked: 'door-to-door', remembered: 'gameboy' },
    { asked: 'gameboy', remembered: 'door-to-door' },
  ])('is the portfolio of the link, $asked, whatever was chosen before', ({ asked, remembered }) => {
    expect(answerTo({ ...FIRST_VISIT, asked, remembered })).toMatchObject({
      portfolio: asked,
      isToRemember: true,
      canBeKept: false,
    });
  });

  it.each(PORTFOLIOS)('has a page of its own for the link to %s, with the preview of that portfolio', (asked) => {
    const shared = answerTo({ ...FIRST_VISIT, asked, isSomeoneWatching: false });
    const bare = answerTo({ ...FIRST_VISIT, isSomeoneWatching: false });

    expect(shared).toMatchObject({ innerRoute: `/en/${asked}` });
    expect(bare).toMatchObject({ portfolio: 'gameboy', innerRoute: null });
  });

  it('ignores a link to a portfolio that does not exist', () => {
    const answer = answerTo({ ...FIRST_VISIT, asked: 'village', remembered: 'door-to-door' });

    expect(answer).toMatchObject({ portfolio: 'door-to-door', isToRemember: false });
  });

  it.each([
    { pathname: '/', innerRoute: '/en/door-to-door' },
    { pathname: '/en', innerRoute: '/en/door-to-door' },
    { pathname: '/fr', innerRoute: '/fr/door-to-door' },
  ])('finds the pages of the portfolio in the language of $pathname', ({ pathname, innerRoute }) => {
    expect(answerTo({ ...FIRST_VISIT, pathname, remembered: 'door-to-door' })).toMatchObject({ innerRoute });
  });
});

describe('any other address', () => {
  it.each([
    { pathname: '/door-to-door', home: '/' },
    { pathname: '/fr/door-to-door', home: '/fr' },
    { pathname: '/en/door-to-door', home: '/en' },
    { pathname: '/fr/door%2Dto%2Ddoor', home: '/fr' },
    { pathname: '/door-to-door/wheel', home: '/' },
    { pathname: '/fr/door-to-door/wheel', home: '/fr' },
    { pathname: '/fr/door-to-door%2Fwheel', home: '/fr' },
  ])('sends $pathname, an inner route, to the home page with this portfolio', ({ pathname, home }) => {
    expect(answerTo({ ...FIRST_VISIT, pathname })).toEqual({ kind: 'redirect', home, portfolio: 'door-to-door' });
  });

  it('sends the page of the link to the GameBoy to the home page with the GameBoy', () => {
    const answer = answerTo({ ...FIRST_VISIT, pathname: '/fr/gameboy' });

    expect(answer).toEqual({ kind: 'redirect', home: '/fr', portfolio: 'gameboy' });
  });

  it('sends the GameBoy under its wheel, an inner route too, to the home page with the GameBoy', () => {
    const answer = answerTo({ ...FIRST_VISIT, pathname: '/fr/gameboy/wheel' });

    expect(answer).toEqual({ kind: 'redirect', home: '/fr', portfolio: 'gameboy' });
  });

  it.each([
    '/nope',
    '/fr/nope',
    '/door-to-door/nope',
    '/door-to-door/wheel/nope',
    '/wheel',
    '/de/door-to-door',
    '/français',
    '/%E0%A4%A',
  ])('has nothing to show on %s, whatever was chosen', (pathname) => {
    const answer = answerTo({ ...FIRST_VISIT, pathname, asked: 'door-to-door', remembered: 'door-to-door' });

    expect(answer).toEqual({ kind: 'unknown' });
  });
});
