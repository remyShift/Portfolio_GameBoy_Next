import { describe, expect, it, vi } from 'vitest';
import { createLanguage } from './language';

describe('the language that the visitor reads', () => {
  it('is the one of the page when it opens', () => {
    expect(createLanguage('fr').locale.get()).toBe('fr');
  });

  it('changes to the other one, and back', () => {
    const language = createLanguage('fr');

    language.change();
    expect(language.locale.get()).toBe('en');

    language.change();
    expect(language.locale.get()).toBe('fr');
  });

  it('tells who follows it, once for each change', () => {
    const language = createLanguage('en');
    const follow = vi.fn();
    language.locale.subscribe(follow);

    language.speak('en');
    expect(follow).not.toHaveBeenCalled();

    language.speak('fr');
    expect(follow).toHaveBeenCalledOnce();
  });

  it('is still known as the one that the server wrote the page in, whatever the visitor reads since', () => {
    const language = createLanguage('en');

    language.change();

    expect(language.pageLocale).toBe('en');
  });
});
