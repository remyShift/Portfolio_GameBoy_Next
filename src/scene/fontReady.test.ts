import { afterEach, describe, expect, it, vi } from 'vitest';
import { fontReady } from './fontReady';

const FROM_NEXT_FONT = '"Londrina Solid", "Londrina Solid Fallback"';

/** What a browser does, which jsdom does not have: one font it cannot get fails the whole request. */
function openBrowserWithout(...missing: string[]) {
  const loaded: string[] = [];
  const load = (font: string) => {
    const families = [...font.matchAll(/"([^"]+)"/g)].map(([, family]) => String(family));
    if (families.some((family) => missing.includes(family)))
      return Promise.reject(new Error('A network error occurred.'));
    loaded.push(...families);
    return Promise.resolve([]);
  };
  Object.defineProperty(document, 'fonts', { configurable: true, value: { load } });
  return loaded;
}

describe('a font to write with on a canvas', () => {
  afterEach(() => {
    Reflect.deleteProperty(document, 'fonts');
  });

  it('is ready on a phone without Arial, which the fallback of next/font is made from', async () => {
    const loaded = openBrowserWithout('Londrina Solid Fallback');

    await fontReady({ families: FROM_NEXT_FONT, weight: 900 });

    expect(loaded).toEqual(['Londrina Solid']);
  });

  it('comes with the letters it has to write, and leaning when it has to', async () => {
    const load = vi.fn().mockResolvedValue([]);
    Object.defineProperty(document, 'fonts', { configurable: true, value: { load } });

    await fontReady({ families: '"Black Han Sans"', weight: 400, style: 'italic', text: '편의점' });

    expect(load).toHaveBeenCalledWith('italic 400 10px "Black Han Sans"', '편의점');
  });

  it('does not keep the words away when the browser cannot get it', async () => {
    openBrowserWithout('Londrina Solid', 'Londrina Solid Fallback');

    await expect(fontReady({ families: FROM_NEXT_FONT, weight: 900 })).resolves.toBeUndefined();
  });
});
