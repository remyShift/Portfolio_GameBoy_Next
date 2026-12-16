// @vitest-environment node
import { getRedirectUrl, getRewrittenUrl } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import proxy from './proxy';

const SITE = 'https://www.remy-shift.dev';

function visit(address: string, cookie = '') {
  return proxy(new NextRequest(SITE + address, { headers: { cookie } }));
}

describe('a visit to the home page', () => {
  it('leaves the GameBoy where it is when nothing was chosen', () => {
    expect(getRewrittenUrl(visit('/'))).toBe(`${SITE}/en`);
    expect(getRewrittenUrl(visit('/fr'))).toBeNull();
    expect(visit('/').cookies.has('portfolio')).toBe(false);
  });

  it('shows the portfolio of the cookie under the same address, in both languages', () => {
    expect(getRewrittenUrl(visit('/', 'portfolio=door-to-door'))).toBe(`${SITE}/en/door-to-door`);
    expect(getRewrittenUrl(visit('/fr', 'portfolio=door-to-door'))).toBe(`${SITE}/fr/door-to-door`);
  });

  it('shows the portfolio of the link at once, for the robots of social networks, and remembers it', () => {
    const response = visit('/fr?portfolio=door-to-door');

    expect(getRewrittenUrl(response)).toBe(`${SITE}/fr/door-to-door?portfolio=door-to-door`);
    expect(response.cookies.get('portfolio')).toMatchObject({ value: 'door-to-door', path: '/', sameSite: 'lax' });
  });

  it('is not kept by the browser when it remembers a choice: a page it has already comes back without the cookie', () => {
    expect(visit('/?portfolio=door-to-door').headers.get('cache-control')).toBe('no-store');
    expect(visit('/?portfolio=gameboy').headers.get('cache-control')).toBe('no-store');
    expect(visit('/', 'portfolio=door-to-door').headers.has('cache-control')).toBe(false);
  });

  it('remembers the GameBoy too when a link asks for it', () => {
    const response = visit('/fr?portfolio=gameboy', 'portfolio=door-to-door');

    expect(getRewrittenUrl(response)).toBe(`${SITE}/fr/gameboy?portfolio=gameboy`);
    expect(response.cookies.get('portfolio')?.value).toBe('gameboy');
  });

  it('keeps the language that next-intl settled, whatever the portfolio', () => {
    const response = visit('/fr', 'portfolio=door-to-door');

    expect(response.cookies.get('NEXT_LOCALE')?.value).toBe('fr');
    expect(response.headers.get('x-middleware-request-x-next-intl-locale')).toBe('fr');
    expect(response.headers.has('x-middleware-next')).toBe(false);
  });

  it('keeps the portfolio of the link when the visitor is sent to their language', () => {
    expect(getRedirectUrl(visit('/?portfolio=door-to-door', 'NEXT_LOCALE=fr'))).toBe(
      `${SITE}/fr?portfolio=door-to-door`,
    );
    expect(getRedirectUrl(visit('/en?portfolio=door-to-door'))).toBe(`${SITE}/?portfolio=door-to-door`);
  });
});

describe('a visitor in front of the wheel', () => {
  const BROWSER = { 'user-agent': 'Mozilla/5.0 (iPhone) Safari/604.1', 'sec-fetch-dest': 'document' };

  it.each([
    { from: 'fr', to: 'en', home: '/', page: '/en/door-to-door/wheel' },
    { from: 'en', to: 'fr', home: '/fr', page: '/fr/door-to-door/wheel' },
  ])('changes from $from to $to, and stays there', ({ from, to, home, page }) => {
    const cookie = `NEXT_LOCALE=${from}; portfolio=gameboy`;
    const open = (address: string, cookies: string) =>
      proxy(new NextRequest(SITE + address, { headers: { ...BROWSER, 'accept-language': from, cookie: cookies } }));

    const answer = open(`/${to}?leaving=gameboy`, cookie);
    const language = answer.cookies.get('NEXT_LOCALE')?.value;
    const wheel = open(`${home}?leaving=gameboy`, `NEXT_LOCALE=${language}; portfolio=gameboy`);

    expect(language).toBe(to);
    expect(getRewrittenUrl(wheel)).toBe(`${SITE}${page}?leaving=gameboy`);
  });
});

describe('a visit to another address', () => {
  it('goes from an inner route to the home page, with the rest of the link', () => {
    expect(getRedirectUrl(visit('/fr/door-to-door?from=phone'))).toBe(`${SITE}/fr?from=phone&portfolio=door-to-door`);
  });

  it('never gets the home page, so that Next.js answers a 404', () => {
    expect(getRewrittenUrl(visit('/nope', 'portfolio=door-to-door'))).toBe(`${SITE}/en/nope`);
  });
});
