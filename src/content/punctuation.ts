const UNBREAKABLE_SPACE = ' ';

/** French sets a space before some marks and after an opening quote: no line ends there. */
export function keepMarksWithTheirWord(text: string): string {
  return text.replaceAll(/ (?=[:;?!»])/g, UNBREAKABLE_SPACE).replaceAll('« ', `«${UNBREAKABLE_SPACE}`);
}
