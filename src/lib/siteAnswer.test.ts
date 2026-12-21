import { describe, expect, it } from 'vitest';
import { ON_THE_WHEEL, PORTFOLIOS } from './portfolioChoice';
import { answerTo } from './siteAnswer';

const VISIT = { pathname: '/fr', search: '', cameFrom: null, isSomeoneWatching: true, chance: 0 };
const SITE = 'https://www.remy-shift.dev';
const CHANCES = [0, 0.24, 0.25, 0.49, 0.5, 0.74, 0.75, 0.999];

describe('the home page', () => {
  it('shows the wheel, over the portfolio that the server draws', () => {
    expect(answerTo(VISIT)).toEqual({ kind: 'wheel', innerRoute: '/fr/gameboy/wheel' });
    expect(answerTo({ ...VISIT, pathname: '/en' })).toEqual({ kind: 'wheel', innerRoute: '/en/gameboy/wheel' });
  });

  it('gives each portfolio the same chance', () => {
    expect(CHANCES.map((chance) => answerTo({ ...VISIT, chance }))).toEqual(
      ['gameboy', 'gameboy', 'door-to-door', 'door-to-door', 'sneakers', 'sneakers', 'shift24', 'shift24'].map(
        (drawn) => ({
          kind: 'wheel',
          innerRoute: `/fr/${drawn}/wheel`,
        }),
      ),
    );
  });

  it('draws nothing when nobody is watching: a robot reads the page of this address', () => {
    expect(answerTo({ ...VISIT, isSomeoneWatching: false, chance: 0.9 })).toEqual({ kind: 'page' });
  });
});

describe('a visitor who leaves a portfolio for the wheel', () => {
  const drawsOf = (cameFrom: string) => CHANCES.map((chance) => answerTo({ ...VISIT, cameFrom, chance }));

  it.each(PORTFOLIOS)('never gets %s again at the first spin, whatever its language', (left) => {
    for (const locale of ['fr', 'en']) {
      const draws = drawsOf(`${SITE}/${locale}/${left}?utm_source=somewhere`);

      expect(draws).not.toContainEqual({ kind: 'wheel', innerRoute: `/fr/${left}/wheel` });
    }
  });

  it.each(PORTFOLIOS)('can get any of the others of the wheel when they leave %s', (left) => {
    const drawn = new Set(drawsOf(`${SITE}/fr/${left}`).map((answer) => answer.kind === 'wheel' && answer.innerRoute));

    expect(drawn).toEqual(new Set(ON_THE_WHEEL.filter((other) => other !== left).map((other) => `/fr/${other}/wheel`)));
  });

  it.each([`${SITE}/fr`, 'https://www.linkedin.com/', 'android-app://com.slack/', 'damaged', ''])(
    'can get any of them when they come from "%s", which is no portfolio',
    (cameFrom) => {
      expect(drawsOf(cameFrom)).toEqual(CHANCES.map((chance) => answerTo({ ...VISIT, chance })));
    },
  );
});

describe('the address of a portfolio', () => {
  it.each(PORTFOLIOS)('opens %s, without the wheel, for a person and for a robot', (portfolio) => {
    for (const isSomeoneWatching of [true, false]) {
      const visit = { ...VISIT, pathname: `/fr/${portfolio}`, isSomeoneWatching };

      expect(answerTo(visit)).toEqual({ kind: 'page' });
    }
  });
});

describe('a link from before the portfolios had an address', () => {
  it.each([
    { pathname: '/fr', search: '?portfolio=door-to-door', address: '/fr/door-to-door' },
    { pathname: '/en', search: '?portfolio=gameboy', address: '/en/gameboy' },
    { pathname: '/', search: '?portfolio=gameboy', address: '/gameboy' },
    { pathname: '/fr', search: '?leaving=gameboy', address: '/fr' },
    { pathname: '/', search: '?leaving=gameboy', address: '/' },
    { pathname: '/fr', search: '?portfolio=village', address: '/fr' },
  ])('goes from $pathname with $search to $address', ({ pathname, search, address }) => {
    for (const isSomeoneWatching of [true, false]) {
      expect(answerTo({ ...VISIT, pathname, search, isSomeoneWatching })).toEqual({ kind: 'redirect', address });
    }
  });

  it('keeps the rest of its address', () => {
    const search = '?utm_source=mail&portfolio=gameboy&utm_medium=cv';

    expect(answerTo({ ...VISIT, search })).toEqual({
      kind: 'redirect',
      address: '/fr/gameboy?utm_source=mail&utm_medium=cv',
    });
  });

  it('is not a link with something else to say', () => {
    expect(answerTo({ ...VISIT, search: '?utm_source=mail' })).toMatchObject({ kind: 'wheel' });
  });
});

describe('any other address', () => {
  it.each([
    { pathname: '/fr/door-to-door/wheel', address: '/fr?from=phone' },
    { pathname: '/gameboy/wheel', address: '/?from=phone' },
    { pathname: '/fr/door-to-door%2Fwheel', address: '/fr?from=phone' },
    { pathname: '/en/sneakers/wheel', address: '/en?from=phone' },
    { pathname: '/fr/shift24/wheel', address: '/fr?from=phone' },
  ])('goes to the wheel from $pathname, the page under it', ({ pathname, address }) => {
    expect(answerTo({ ...VISIT, pathname, search: '?from=phone' })).toEqual({ kind: 'redirect', address });
  });

  it.each([
    '/nope',
    '/fr/nope',
    '/fr/gameboy/nope',
    '/fr/gameboy/wheel/nope',
    '/fr/wheel/wheel',
    '/fr/sneakers/nope',
    '/fr/shift24/nope',
    '/fr/fr/gameboy/wheel',
    '/de',
    '/de/gameboy',
    '/%E0%A4%A',
  ])('has nothing to show on %s, whatever it asks for', (pathname) => {
    expect(answerTo({ ...VISIT, pathname, search: '?portfolio=gameboy' })).toEqual({ kind: 'unknown' });
  });
});
