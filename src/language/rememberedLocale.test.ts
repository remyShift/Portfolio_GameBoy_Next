import { describe, expect, it } from 'vitest';
import { localeIn, rememberLocale } from './rememberedLocale';

describe('the language that the browser remembers', () => {
  it('is the last one that the visitor chose, for the server to find it at the next visit', () => {
    rememberLocale('fr');
    expect(localeIn(document.cookie)).toBe('fr');

    rememberLocale('en');
    expect(localeIn(document.cookie)).toBe('en');
  });

  it('is found among other cookies', () => {
    expect(localeIn('portfolio=gameboy; NEXT_LOCALE=fr; other=1')).toBe('fr');
  });

  it.each(['', 'portfolio=gameboy', 'NEXT_LOCALE=de', 'NEXT_LOCALE=', 'MY_NEXT_LOCALE=fr'])(
    'is none of them for "%s"',
    (cookies) => {
      expect(localeIn(cookies)).toBeUndefined();
    },
  );
});
