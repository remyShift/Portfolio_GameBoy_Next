// @vitest-environment node
import { getRedirectUrl, getRewrittenUrl } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { ON_THE_WHEEL } from '@/lib/portfolioChoice';
import proxy from './proxy';

const SITE = 'https://www.remy-shift.dev';
const PERSON = { 'user-agent': 'Mozilla/5.0 (iPhone) Safari/604.1', 'sec-fetch-dest': 'document' };
const ROBOT = { 'user-agent': 'LinkedInBot/1.0' };

function visit(address: string, headers: Record<string, string> = PERSON) {
  return proxy(new NextRequest(SITE + address, { headers }));
}

describe('the bare address', () => {
  it.each([
    { headers: { 'accept-language': 'fr-FR,fr;q=0.9' }, home: '/fr' },
    { headers: { 'accept-language': 'en-GB' }, home: '/en' },
    { headers: { 'accept-language': 'ko' }, home: '/en' },
    { headers: { 'accept-language': 'fr', cookie: 'NEXT_LOCALE=en' }, home: '/en' },
    { headers: {}, home: '/en' },
  ])('leads to $home with $headers', ({ headers, home }) => {
    const response = visit('/?utm_source=mail', { ...PERSON, ...headers });

    expect(getRedirectUrl(response)).toBe(`${SITE}${home}?utm_source=mail`);
    expect(response.status).toBe(307);
  });

  it('is completed with the language in front of the name of a portfolio too', () => {
    expect(getRedirectUrl(visit('/gameboy', { ...PERSON, cookie: 'NEXT_LOCALE=fr' }))).toBe(`${SITE}/fr/gameboy`);
  });
});

describe('the home page in a language', () => {
  it.each(['fr', 'en'])('shows the wheel under its own address in %s, even to who has come before', (locale) => {
    const response = visit(`/${locale}`, { ...PERSON, cookie: `portfolio=gameboy; NEXT_LOCALE=${locale}` });

    expect(ON_THE_WHEEL.map((portfolio) => `${SITE}/${locale}/${portfolio}/wheel`)).toContain(
      getRewrittenUrl(response),
    );
    expect(response.headers.has('x-middleware-next')).toBe(false);
  });

  it('draws among the others for who comes from a portfolio', () => {
    const draws = Array.from({ length: 40 }, () => visit('/fr', { ...PERSON, referer: `${SITE}/fr/gameboy` }));

    expect(new Set(draws.map(getRewrittenUrl))).toEqual(
      new Set([`${SITE}/fr/door-to-door/wheel`, `${SITE}/fr/sneakers/wheel`, `${SITE}/fr/shift24/wheel`]),
    );
  });

  it('remembers the language of the address, which next-intl settles', () => {
    const response = visit('/fr', { ...PERSON, cookie: 'NEXT_LOCALE=en' });

    expect(response.cookies.get('NEXT_LOCALE')?.value).toBe('fr');
    expect(response.headers.get('x-middleware-request-x-next-intl-locale')).toBe('fr');
  });

  it('is left as it is for a robot', () => {
    expect(getRewrittenUrl(visit('/fr', ROBOT))).toBeNull();
    expect(getRedirectUrl(visit('/fr', ROBOT))).toBeNull();
  });
});

describe('the address of a portfolio', () => {
  it.each([PERSON, ROBOT])('is left as it is', (headers) => {
    const response = visit('/fr/door-to-door', headers);

    expect(getRewrittenUrl(response)).toBeNull();
    expect(getRedirectUrl(response)).toBeNull();
    expect(response.ok).toBe(true);
  });
});

describe('a link from before the portfolios had an address', () => {
  it('leads to the portfolio, with the rest of the link and for the time being', () => {
    const response = visit('/fr?portfolio=door-to-door&utm_source=mail');

    expect(getRedirectUrl(response)).toBe(`${SITE}/fr/door-to-door?utm_source=mail`);
    expect(response.status).toBe(307);
  });
});

describe('an unknown address', () => {
  it.each(['/nope', '/fr/nope', '/de/gameboy'])('is left to Next.js, which answers a 404 on %s', (address) => {
    const response = visit(address);

    expect(getRewrittenUrl(response)).toBeNull();
    expect(getRedirectUrl(response)).toBeNull();
  });
});

describe('every answer', () => {
  it.each(['/fr', '/fr/gameboy'])('leaves the pages of %s to say which ones are its translations', (address) => {
    expect(visit(address, ROBOT).headers.has('link')).toBe(false);
  });
});
