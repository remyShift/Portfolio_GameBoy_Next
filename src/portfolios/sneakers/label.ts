import type { ProjectId } from '@/content/facts';
import { periodOf } from '@/content/projectPeriods';
import { PILE } from './pile';
import type { Box, PileWords } from './pileWords';

/** What the label on the front of a box says, as a shop would print it for a pair of sneakers. */
export interface Label {
  name: string;
  line: string;
  colourway: string;
  size: string;
  /** As KS 2612 001. */
  reference: string;
  /** The barcode of the reference, from the left: a bar, a space, a bar... each as wide as so many of the thinnest. */
  bars: number[];
  /** The names of what it says. */
  captions: PileWords['label'];
}

/** The two letters of each brand, at the start of its reference. */
const BRAND_CODES: Record<ProjectId, string> = {
  kasten: 'KS',
  'e-commerce': 'OL',
  kicksfolio: 'KF',
  'drumn-learn': 'DL',
  enigma: 'EN',
};
/** Rémy's, who keeps the empty box for the project of the visitor. */
const EMPTY_BOX_CODE = 'RC';
const DIGITS_OF_A_YEAR = 2;
const DIGITS_OF_A_NUMBER = 3;

export function labelOf(box: Box, pile: PileWords): Label {
  const { project, name, line, colourway, size } = box;
  return { name, line, colourway, size, ...barcodeOf(project), captions: pile.label };
}

/** The reference of a box and its bars, the same in every language. */
export function barcodeOf(project: ProjectId): Pick<Label, 'reference' | 'bars'> {
  const { from, until = from } = periodOf(project);
  const reference = writeReference(BRAND_CODES[project], until, PILE.indexOf(project) + 1);
  return { reference, bars: barsOf(reference) };
}

/** The box beside the pile, after the last one. */
export function labelOfEmptyBox(pile: PileWords): Label {
  const { name, line, colourway, size, availableFrom } = pile.emptyBox;
  const reference = writeReference(EMPTY_BOX_CODE, availableFrom, PILE.length + 1);
  return { name, line, colourway, size, reference, bars: barsOf(reference), captions: pile.label };
}

/** A month as 2026-12, and the place of the box from the top of the pile. */
function writeReference(code: string, month: string, number: number): string {
  const [year = '', monthOfTheYear = ''] = month.split('-');
  return `${code} ${year.slice(-DIGITS_OF_A_YEAR)}${monthOfTheYear} ${String(number).padStart(DIGITS_OF_A_NUMBER, '0')}`;
}

// About as many as on a real box, and each one wide enough to be seen on a phone.
const BAR_COUNT = 19;
const WIDEST_BAR = 4;
// Why these: those of Numerical Recipes, enough for something that only has to look random. On 32 bits.
const MULTIPLIER = 1_664_525;
const INCREMENT = 1_013_904_223;
// Why: the low bits of such a generator repeat, the high ones do not.
const LOW_BITS = 16;
const FNV_OFFSET = 2_166_136_261;
const FNV_PRIME = 16_777_619;

/** Looks random, but depends only on the reference: the same label at each visit. */
function barsOf(reference: string): number[] {
  let seed = hashOf(reference);
  // A space between two bars.
  return Array.from({ length: BAR_COUNT + BAR_COUNT - 1 }, () => {
    seed = (Math.imul(seed, MULTIPLIER) + INCREMENT) >>> 0;
    return 1 + ((seed >>> LOW_BITS) % WIDEST_BAR);
  });
}

/** FNV-1a: close references, as those of two boxes side by side, give far apart numbers. */
function hashOf(text: string): number {
  let hash = FNV_OFFSET;
  for (const character of text) hash = Math.imul(hash ^ character.charCodeAt(0), FNV_PRIME) >>> 0;
  return hash;
}
