import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { followLanguage } from './followLanguage';
import { createLanguage, type Language } from './language';
import { localeIn, rememberLocale } from './rememberedLocale';

describe('the page while its language changes', () => {
  let language: Language;
  let stopFollowing: () => void;

  beforeEach(() => {
    document.documentElement.lang = 'en';
    history.replaceState({ kept: true }, '', '/en/door-to-door?utm_source=mail');
    rememberLocale('en');
    language = createLanguage('en');
    stopFollowing = followLanguage(language);
  });

  afterEach(() => {
    stopFollowing();
    vi.restoreAllMocks();
  });

  it('says which one it is in, for a screen reader to read it with the right voice', () => {
    language.speak('fr');

    expect(document.documentElement.lang).toBe('fr');
  });

  it('takes the address of that language, without another page to go back through', () => {
    const pagesBehind = history.length;

    language.speak('fr');

    expect(location.pathname + location.search).toBe('/fr/door-to-door?utm_source=mail');
    expect(history.length).toBe(pagesBehind);
    expect(history.state).toEqual({ kept: true });
  });

  it('is in that language again when it is reloaded', () => {
    language.speak('fr');

    expect(localeIn(document.cookie)).toBe('fr');
  });

  it('is remembered in the language of its address when it opens, even if the server could not say so', () => {
    rememberLocale('fr');

    const stopFollowingToo = followLanguage(language);

    expect(localeIn(document.cookie)).toBe('en');
    stopFollowingToo();
  });

  it('takes the last language chosen when the visitor comes back to it as they left it', () => {
    rememberLocale('fr');

    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));

    expect(language.locale.get()).toBe('fr');
    expect(location.pathname).toBe('/fr/door-to-door');
  });

  it.each([
    { type: 'back_forward', expected: 'fr' },
    { type: 'navigate', expected: 'en' },
  ])('opens in $expected after a $type, when the browser shows a page that it had kept', ({ type, expected }) => {
    vi.spyOn(performance, 'getEntriesByType').mockReturnValue([{ type } as PerformanceNavigationTiming]);
    rememberLocale('fr');

    const stopFollowingToo = followLanguage(language);

    expect(language.locale.get()).toBe(expected);
    stopFollowingToo();
  });

  it('keeps its own when the browser remembers none', () => {
    document.cookie = 'NEXT_LOCALE=; path=/; max-age=0';

    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));

    expect(language.locale.get()).toBe('en');
  });
});
