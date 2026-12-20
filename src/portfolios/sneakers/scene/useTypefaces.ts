'use client';

import { useEffect, useState } from 'react';
import type { ProjectId } from '@/content/facts';
import { fontReady } from '@/scene/fontReady';
import type { Mark } from './brands';
import type { LabelFonts } from './sticker';

/** The fonts of the pile, as the canvases write with them. */
export interface Typefaces {
  label: LabelFonts;
  /** The logo of each brand. */
  marks: Record<ProjectId, Mark>;
}

interface Font {
  /** The variable of the style sheet where next/font lists it. */
  variable: string;
  weight: number;
}

const NARROW = { variable: '--font-archivo-narrow', weight: 500 };
const NARROW_BOLD = { ...NARROW, weight: 700 };
const BLACK = { variable: '--font-archivo-black', weight: 400 };

/** The name of each brand as its logo writes it, in its own font. */
const MARKS: Record<ProjectId, Font & Pick<Mark, 'text' | 'slant'>> = {
  kasten: { variable: '--font-kasten', weight: 700, text: 'Kasten' },
  'e-commerce': { variable: '--font-olis-lab', weight: 400, text: 'Oli’s Lab' },
  kicksfolio: { ...BLACK, text: 'KICKS', slant: -0.22 },
  'drumn-learn': { variable: '--font-drumn-learn', weight: 400, text: 'DRUM’N' },
  enigma: { variable: '--font-enigma', weight: 700, text: 'ENIGMA' },
};

/** Once every font of the pile can be drawn on a canvas, or the browser gave up on it. */
export function useTypefaces(): Typefaces | null {
  const [typefaces, setTypefaces] = useState<Typefaces | null>(null);

  useEffect(() => {
    let isDiscarded = false;
    const style = getComputedStyle(document.documentElement);
    const familiesOf = ({ variable }: Font) => style.getPropertyValue(variable);
    const fonts = [NARROW, NARROW_BOLD, BLACK, ...Object.values(MARKS)];
    void Promise.all(fonts.map((font) => fontReady({ families: familiesOf(font), weight: font.weight }))).then(() => {
      if (isDiscarded) return;
      const marks = Object.fromEntries(
        Object.entries(MARKS).map(([project, { text, slant, ...font }]) => [
          project,
          { text, slant, families: familiesOf(font), weight: font.weight },
        ]),
      );
      // Why: Object.fromEntries forgets the keys, which are those of MARKS.
      setTypefaces({
        label: { text: familiesOf(NARROW), figure: familiesOf(BLACK) },
        marks: marks as Typefaces['marks'],
      });
    });
    return () => {
      isDiscarded = true;
    };
  }, []);

  return typefaces;
}
