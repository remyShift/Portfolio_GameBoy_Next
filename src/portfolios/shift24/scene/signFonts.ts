import { Black_Han_Sans, Gaegu } from 'next/font/google';

// Why apart from the fonts of the page: a Korean font is 120 slices, whose style sheet would hold the text back. It comes
// with the scene, and nothing else writes with them.
const blackHanSans = Black_Han_Sans({ weight: '400', preload: false });
const gaegu = Gaegu({ weight: '700', preload: false });

/** Of the signs in Korean. */
export const HANGUL = blackHanSans.style.fontFamily;
/** Of what a finger wrote in the fog. */
export const FINGER = gaegu.style.fontFamily;
