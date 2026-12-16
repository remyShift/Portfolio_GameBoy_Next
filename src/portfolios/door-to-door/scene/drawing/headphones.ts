import { INK, type Mark, ACCENT } from './marks';
import { ovalPath } from './paths';

/** Around the neck, between the collar and the head. */
export const HEADPHONES: Mark[] = [
  // The band goes behind the head, and holds both sides in one piece of paper.
  { path: 'M140 184 Q104 164 122 138 L184 138 Q204 162 186 182', line: 10 },
  { path: ovalPath({ x: 146, y: 189, width: 25, height: 33 }), fill: ACCENT, line: 5 },
  { path: ovalPath({ x: 146, y: 189, width: 9, height: 14 }), fill: INK },
  { path: ovalPath({ x: 184, y: 188, width: 18, height: 30 }), fill: ACCENT, line: 5 },
];
