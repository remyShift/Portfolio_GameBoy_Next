import { INK, type Mark, PAPER } from './marks';

/** A hand that comes from below and holds a phone in front of the visitor: what is behind it. */
export const HAND_BEHIND_PHONE: Mark[] = [
  { path: 'M232 520 Q222 440 190 380', thickness: 62, fill: PAPER },
  { path: 'M250 540 L236 462', thickness: 84, fill: INK },
  { path: 'M120 330 Q150 290 210 300 Q246 320 236 400 Q190 430 150 410 Z', fill: PAPER, line: 5.5 },
  { path: 'M130 290 L38 284', thickness: 24, fill: PAPER },
  { path: 'M130 320 L34 318', thickness: 24, fill: PAPER },
  { path: 'M132 350 L38 352', thickness: 24, fill: PAPER },
  { path: 'M140 378 L48 384', thickness: 22, fill: PAPER },
];

export const THUMB: Mark[] = [
  { path: 'M232 392 Q246 340 214 306', thickness: 28, fill: PAPER },
  { path: 'M206 304 Q212 296 221 302', line: 3.5 },
];
