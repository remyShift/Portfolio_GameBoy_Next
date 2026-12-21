import { ACCENT, INK, type Mark, PAPER } from './marks';
import { ovalPath } from './paths';

/** Where the head of the cat is pinned to its body, on the sheet of the figure. */
export const CAT_NECK = { x: 196, y: 474 };

const BACK = 'M66 494 Q50 440 108 428 Q170 418 206 452 Q222 472 218 494 Z';

/** A ginger and white cat, curled up on the ground and facing the right, without its head. */
export const CURLED_CAT: Mark[] = [
  { path: BACK, fill: PAPER, line: 5.5 },
  { path: 'M74 468 Q70 440 110 434 Q162 426 196 452 Q168 462 138 454 Q104 458 90 486 Z', fill: ACCENT },
  { path: 'M110 494 Q104 470 128 462', line: 3.5 },
  { path: BACK, line: 5.5 },
  { path: 'M184 494 Q178 458 200 444 Q224 446 226 474 L224 494 Z', fill: PAPER, line: 5 },
  { path: 'M70 474 Q34 494 80 494 Q140 496 182 488', thickness: 15, fill: ACCENT },
  { path: ovalPath({ x: 222, y: 488, width: 36, height: 15 }), fill: PAPER, line: 4.5 },
];

const EARS: Mark[] = [
  { path: 'M200 452 L206 420 L226 440 Z', fill: ACCENT, line: 5 },
  { path: 'M238 440 L260 422 L262 454 Z', fill: ACCENT, line: 5 },
  { path: 'M206 436 L208 428 L215 436 M250 434 L256 430 L256 440', line: 3, ink: PAPER },
];
const SKULL: Mark = { path: ovalPath({ x: 230, y: 462, width: 66, height: 52 }), fill: ACCENT, line: 5.5 };
const MUZZLE: Mark[] = [
  { path: 'M230 446 Q222 462 212 476 Q230 492 248 476 Q238 462 230 446 Z', fill: PAPER },
  { path: 'M225 466 L235 466 L230 472 Z', fill: INK },
  { path: 'M230 472 Q227 478 222 476 M230 472 Q233 478 238 476', line: 2.5 },
  { path: 'M212 474 L190 470 M212 479 L192 484 M248 474 L270 470 M248 479 L268 484', line: 2.5 },
];

/** Eyes shut, resting on its paws. */
export const SLEEPING_CAT_HEAD: Mark[] = [
  ...EARS,
  SKULL,
  ...MUZZLE,
  { path: 'M206 458 Q213 464 220 458 M240 458 Q247 464 254 458', line: 3.5 },
];

/** Eyes open, to see who comes up the stairs. */
export const WATCHING_CAT_HEAD: Mark[] = [
  ...EARS,
  SKULL,
  ...MUZZLE,
  { path: ovalPath({ x: 213, y: 457, width: 15, height: 16 }), fill: PAPER, line: 3 },
  { path: ovalPath({ x: 247, y: 457, width: 15, height: 16 }), fill: PAPER, line: 3 },
  { path: ovalPath({ x: 211, y: 456, width: 5, height: 11 }), fill: INK },
  { path: ovalPath({ x: 245, y: 456, width: 5, height: 11 }), fill: INK },
];
