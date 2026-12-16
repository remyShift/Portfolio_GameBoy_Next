import { ACCENT, INK, type Mark, PAPER } from './marks';
import { ovalPath, placeMarks } from './paths';

const FROM_BEHIND: Mark[] = [
  { path: 'M-62 60 Q-60 -2 -18 -8 L18 -8 Q60 -2 62 60 Z', fill: INK, line: 5, ink: PAPER },
  { path: ovalPath({ x: 0, y: -46, width: 74, height: 84 }), fill: INK, line: 5, ink: PAPER },
];

const spectatorAt = (x: number, hair: Mark[] = []): Mark[] =>
  placeMarks([...FROM_BEHIND, ...hair], { x, y: 450, turn: 0 });

const BUN: Mark[] = [{ path: ovalPath({ x: 0, y: -98, width: 38, height: 34 }), fill: INK, line: 5, ink: PAPER }];
const CAP: Mark[] = [
  { path: 'M-38 -50 Q-40 -94 0 -94 Q40 -94 38 -50 Q0 -62 -38 -50 Z', fill: ACCENT, line: 5 },
  { path: 'M-14 -58 Q0 -72 14 -58', line: 4 },
];
const HEADBAND: Mark[] = [{ path: 'M-36 -62 Q0 -82 36 -62', line: 8, ink: ACCENT }];

/** The last rows of a room, from behind, side by side. */
export const FRONT_ROW: Mark[] = [
  ...spectatorAt(-22),
  ...spectatorAt(278, HEADBAND),
  ...spectatorAt(78, CAP),
  ...spectatorAt(178, BUN),
];
