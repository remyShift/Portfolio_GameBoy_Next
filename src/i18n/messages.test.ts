import { describe, it, expect } from 'vitest';
import fr from '../../messages/fr.json';
import en from '../../messages/en.json';
import { mountainCopyIn } from '@/portfolios/gameboy/mountain/copy';

function collectKeys(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return [prefix];
  }
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    collectKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

function get(value: unknown, path: string): unknown {
  return path.split('.').reduce((child, key) => (child as Record<string, unknown>)[key], value);
}

describe('messages parity', () => {
  it('fr and en share the exact same key set', () => {
    const frKeys = collectKeys(fr).sort();
    const enKeys = collectKeys(en).sort();
    expect(enKeys).toEqual(frKeys);
  });

  it.each([
    { locale: 'fr', messages: fr },
    { locale: 'en', messages: en },
  ] as const)('leaves no message empty in $locale', ({ messages }) => {
    for (const key of collectKeys(messages)) expect(String(get(messages, key)).trim(), key).not.toBe('');
  });
});

describe('the pile of sneakers', () => {
  it('has the title, the description and the sharing card of a page, and a link to the other language', () => {
    expect(Object.keys(fr.sneakers).toSorted()).toEqual([
      'description',
      'otherLanguage',
      'sharingImage',
      'title',
      'unavailable',
    ]);
    expect(fr.sneakers.title).toBe(fr.doorToDoor.title);
    expect(en.sneakers.title).toBe(en.doorToDoor.title);
  });
});

describe('the shop SHIFT24', () => {
  it('has the title, the description and the sharing card of a page, a link to the other language, and words for when it cannot be drawn', () => {
    expect(Object.keys(fr.shift24).toSorted()).toEqual([
      'description',
      'otherLanguage',
      'sharingImage',
      'title',
      'unavailable',
    ]);
    expect(fr.shift24.title).toBe(fr.doorToDoor.title);
    expect(en.shift24.title).toBe(en.doorToDoor.title);
  });
});

describe('the link to the wheel', () => {
  it.each([
    { locale: 'fr', messages: fr },
    { locale: 'en', messages: en },
  ] as const)('has one name in $locale, which the menu of the GameBoy writes in capitals', ({ locale, messages }) => {
    expect(mountainCopyIn(locale).menu.wheel).toBe(messages.wheel.link.toUpperCase());
  });
});
