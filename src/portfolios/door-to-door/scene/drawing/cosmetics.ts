import { ACCENT, INK, type Mark, PAPER } from './marks';
import { ovalPath, placeMarks } from './paths';

const PUMP_BOTTLE: Mark[] = [
  { path: 'M0 -82 L0 -104 M-26 -100 Q-24 -108 -12 -108 L10 -108', line: 10 },
  { path: 'M-12 -86 L12 -86 L12 -76 L-12 -76 Z', fill: INK, line: 4 },
  { path: 'M-18 -76 L18 -76 Q28 -72 28 -60 L28 0 L-28 0 L-28 -60 Q-28 -72 -18 -76 Z', fill: ACCENT, line: 5 },
  { path: 'M-15 -50 L15 -50 L15 -18 L-15 -18 Z', fill: PAPER, line: 4 },
];
const JAR: Mark[] = [
  { path: 'M-30 -36 L30 -36 L27 -4 Q26 0 22 0 L-22 0 Q-26 0 -27 -4 Z', fill: PAPER, line: 5 },
  { path: 'M-33 -54 L33 -54 L33 -36 L-33 -36 Z', fill: INK, line: 4 },
  { path: ovalPath({ x: 0, y: -18, width: 15, height: 15 }), fill: ACCENT, line: 4 },
];
const TUBE: Mark[] = [
  { path: 'M-26 -94 L26 -94 L16 -14 L-16 -14 Z', fill: PAPER, line: 5 },
  { path: 'M-24 -78 L24 -78 M-18 -34 L18 -34', line: 4 },
  { path: 'M-15 -14 L15 -14 L15 0 L-15 0 Z', fill: INK, line: 4 },
];

/** Two boards of creams and lotions. */
export const COSMETICS: Mark[] = [
  { path: 'M84 290 L84 494 M216 290 L216 494', line: 9 },
  ...placeMarks(PUMP_BOTTLE, { x: 118, y: 344, turn: 0 }),
  ...placeMarks(JAR, { x: 182, y: 344, turn: 0 }),
  ...placeMarks(TUBE, { x: 118, y: 472, turn: 0 }),
  ...placeMarks(PUMP_BOTTLE, { x: 182, y: 472, turn: 0 }),
  { path: 'M76 344 L224 344 L224 358 L76 358 Z', fill: PAPER, line: 5 },
  { path: 'M76 472 L224 472 L224 486 L76 486 Z', fill: PAPER, line: 5 },
];
