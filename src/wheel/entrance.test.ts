import { beforeEach, describe, expect, it } from 'vitest';
import { enterInPlace } from './entrance';

describe('the address of a visitor who goes into a portfolio', () => {
  beforeEach(() => history.replaceState(null, '', '/fr?utm_source=mail'));

  const address = () => location.pathname + location.search;

  it('is the one of the portfolio, in the language that they read', () => {
    enterInPlace('door-to-door', { locale: 'en', way: 'through the wheel' });

    expect(location.pathname).toBe('/en/door-to-door');
  });

  it('comes after the one of the wheel, for the back button to lead there, with what brought them to the site', () => {
    const pagesBehind = history.length;

    enterInPlace('gameboy', { locale: 'fr', way: 'through the wheel' });

    expect(address()).toBe('/fr/gameboy?utm_source=mail');
    expect(history.length).toBe(pagesBehind + 1);
  });

  it('replaces the one of the wheel when it never came, or the back button would lead to the portfolio again', () => {
    const pagesBehind = history.length;

    enterInPlace('gameboy', { locale: 'fr', way: 'without the wheel' });

    expect(address()).toBe('/fr/gameboy?utm_source=mail');
    expect(history.length).toBe(pagesBehind);
  });
});
