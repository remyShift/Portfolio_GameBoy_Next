import { describe, expect, it } from 'vitest';
import { LINE_LENGTH, LINES_PER_PAGE, pagesOf } from './pages';

const LONG_TEXT = 'La première piste commence au pied de la montagne. '.repeat(12).trim();

describe('a text cut into pages for the small screen', () => {
  it('keeps a short text on one line', () => {
    expect(pagesOf('Bonjour')).toEqual([['Bonjour']]);
  });

  it('never goes past the end of a line, nor below the last one', () => {
    const pages = pagesOf(LONG_TEXT);

    expect(pages.length).toBeGreaterThan(1);
    expect(pages.every((lines) => lines.length <= LINES_PER_PAGE)).toBe(true);
    expect(pages.flat().every((line) => line.length <= LINE_LENGTH)).toBe(true);
  });

  it('loses no word on the way', () => {
    expect(pagesOf(LONG_TEXT).flat().join(' ')).toBe(LONG_TEXT);
  });

  it.each([':', ';', '?', '!', '»'])('never starts a line with %s, which French sets after a space', (mark) => {
    const text = `${'a'.repeat(LINE_LENGTH - 5)} mots ${mark} suite`;

    expect(
      pagesOf(text)
        .flat()
        .every((line) => !line.startsWith(mark)),
    ).toBe(true);
  });

  it('never leaves an opening quote alone at the end of a line', () => {
    const text = `${'a'.repeat(LINE_LENGTH - 2)} « Bonjour »`;

    expect(pagesOf(text)[0]?.[0]).not.toContain('«');
  });
});
