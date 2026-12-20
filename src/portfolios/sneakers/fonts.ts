import { Archivo_Black, Archivo_Narrow, Italiana, Rubik_Mono_One, Silkscreen, Zilla_Slab } from 'next/font/google';

// The labels, and their large figures.
export const archivoNarrow = Archivo_Narrow({
  weight: ['500', '700'],
  subsets: ['latin'],
  variable: '--font-archivo-narrow',
});

export const archivoBlack = Archivo_Black({ weight: '400', subsets: ['latin'], variable: '--font-archivo-black' });

// The brands of the boxes, which only the canvases of the scene write. Why not preloaded: the text of the page has none.
export const zillaSlab = Zilla_Slab({ weight: '700', subsets: ['latin'], variable: '--font-kasten', preload: false });
export const italiana = Italiana({ weight: '400', subsets: ['latin'], variable: '--font-olis-lab', preload: false });
export const rubikMonoOne = Rubik_Mono_One({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-drumn-learn',
  preload: false,
});
export const silkscreen = Silkscreen({ weight: '700', subsets: ['latin'], variable: '--font-enigma', preload: false });

/** Every family of the pile, for the root of its pages. */
export const FONT_VARIABLES = [archivoNarrow, archivoBlack, zillaSlab, italiana, rubikMonoOne, silkscreen]
  .map(({ variable }) => variable)
  .join(' ');
