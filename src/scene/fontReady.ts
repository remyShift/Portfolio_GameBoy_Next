interface ListedFont {
  /** The fonts in order of preference, as a style sheet lists them. */
  families: string;
  weight: number;
}

/** Waits until a canvas can write with the first font of a list, or until the browser gives up on it. */
export async function fontReady({ families, weight }: ListedFont): Promise<void> {
  // Why: next/font lists a fallback made from Arial. Android has no Arial, and one missing font fails the whole request.
  const [favourite] = families.split(',');
  try {
    await document.fonts.load(`${weight} 10px ${favourite}`);
  } catch {
    // Why: words in another font are better than no words.
  }
}
