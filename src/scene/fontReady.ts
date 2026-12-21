interface ListedFont {
  /** The fonts in order of preference, as a style sheet lists them. */
  families: string;
  weight: number;
  style?: 'italic';
  /** What it has to write. Why: a Korean font comes in slices, and a browser only loads those of the letters it is given. */
  text?: string;
}

/** Waits until a canvas can write with the first font of a list, or until the browser gives up on it. */
export async function fontReady({ families, weight, style, text }: ListedFont): Promise<void> {
  // Why: next/font lists a fallback made from Arial. Android has no Arial, and one missing font fails the whole request.
  const [favourite] = families.split(',');
  try {
    await document.fonts.load([style, weight, '10px', favourite].filter(Boolean).join(' '), text);
  } catch {
    // Why: words in another font are better than no words.
  }
}
