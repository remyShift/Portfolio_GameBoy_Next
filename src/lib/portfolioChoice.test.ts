import { describe, expect, it } from 'vitest';
import { answerTo } from './portfolioChoice';

const FIRST_VISIT = { pathname: '/', asked: null, remembered: undefined };

describe('the home page', () => {
  it('is the GameBoy when nothing was chosen', () => {
    expect(answerTo(FIRST_VISIT)).toEqual({ kind: 'home', portfolio: 'gameboy', innerRoute: null, isAsked: false });
  });

  it('is the portfolio that the visitor chose before', () => {
    const answer = answerTo({ ...FIRST_VISIT, remembered: 'door-to-door' });

    expect(answer).toMatchObject({ portfolio: 'door-to-door', isAsked: false });
  });

  it.each(['', 'village', 'Door-To-Door', 'constructor', '%E0%A4%A'])(
    'is the GameBoy when what was remembered is damaged: "%s"',
    (remembered) => {
      expect(answerTo({ ...FIRST_VISIT, remembered })).toEqual(answerTo(FIRST_VISIT));
    },
  );

  it.each([
    { asked: 'door-to-door', remembered: 'gameboy' },
    { asked: 'gameboy', remembered: 'door-to-door' },
  ])('is the portfolio of the link, $asked, whatever was chosen before', ({ asked, remembered }) => {
    expect(answerTo({ ...FIRST_VISIT, asked, remembered })).toMatchObject({ portfolio: asked, isAsked: true });
  });

  it('ignores a link to a portfolio that does not exist', () => {
    const answer = answerTo({ ...FIRST_VISIT, asked: 'village', remembered: 'door-to-door' });

    expect(answer).toMatchObject({ portfolio: 'door-to-door', isAsked: false });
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
  ])('sends $pathname, an inner route, to the home page with this portfolio', ({ pathname, home }) => {
    expect(answerTo({ ...FIRST_VISIT, pathname })).toEqual({ kind: 'redirect', home, portfolio: 'door-to-door' });
  });

  it.each([
    '/nope',
    '/fr/nope',
    '/gameboy',
    '/fr/gameboy',
    '/door-to-door/nope',
    '/de/door-to-door',
    '/français',
    '/%E0%A4%A',
  ])('has nothing to show on %s, whatever was chosen', (pathname) => {
    const answer = answerTo({ pathname, asked: 'door-to-door', remembered: 'door-to-door' });

    expect(answer).toEqual({ kind: 'unknown' });
  });
});
