// In characters of the pixel font, which are all as wide.
export const LINE_LENGTH = 27;
export const LINES_PER_PAGE = 6;

export type Page = readonly string[];

/** The text as the screen shows it, a few lines at a time. */
export function pagesOf(text: string): Page[] {
  const lines = linesOf(text);
  const pageCount = Math.ceil(lines.length / LINES_PER_PAGE);
  return Array.from({ length: pageCount }, (_, page) =>
    lines.slice(page * LINES_PER_PAGE, (page + 1) * LINES_PER_PAGE),
  );
}

/** The whole text again, for where no line is too long. */
export function textOf(pages: readonly Page[]): string {
  return pages.flat().join(' ');
}

function linesOf(text: string): string[] {
  return wordsOf(text).reduce<string[]>((lines, word) => {
    const longer = [...lines.slice(-1), word].join(' ');
    return longer.length > LINE_LENGTH ? [...lines, word] : [...lines.slice(0, -1), longer];
  }, []);
}

const UNBREAKABLE_SPACE = '\u00a0';

/** French sets a space before some marks and after an opening quote: they stay with their word all the same. */
function wordsOf(text: string): string[] {
  return text.replaceAll('« ', `«${UNBREAKABLE_SPACE}`).split(/ (?![:;?!»])/);
}
