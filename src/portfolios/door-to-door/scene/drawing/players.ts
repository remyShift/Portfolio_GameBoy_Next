import { BARE_EAR, FACE, SKULL } from './heads';
import { ACCENT, INK, type Mark, PAPER } from './marks';
import { ovalPath, placeMarks } from './paths';

const RACKET: Mark[] = [
  { path: 'M0 34 L0 72', line: 13 },
  { path: ovalPath({ x: 0, y: 0, width: 62, height: 74 }), fill: PAPER, line: 7 },
  {
    path: 'M-12 -14 L-12.100 -14 M4 -18 L4.100 -18 M16 -4 L16.100 -4 M-14 4 L-14.100 4 M2 2 L2.100 2 M12 16 L12.100 16 M-6 20 L-6.100 20',
    line: 8,
  },
];
const racketAt = (x: number, y: number, turn: number): Mark[] => placeMarks(RACKET, { x, y, turn });

const shoe = (x: number, y: number): Mark => ({
  path: `M${x - 18} ${y - 18} Q${x} ${y - 20} ${x + 10} ${y - 12} Q${x + 32} ${y - 8} ${x + 30} ${y + 6} L${x - 18} ${y + 6} Z`,
  fill: PAPER,
  line: 5,
});

const PLAYING_BODY: Mark[] = [
  { path: 'M130 330 Q100 380 76 446', thickness: 22, fill: PAPER },
  { path: 'M168 330 Q212 372 206 452', thickness: 22, fill: PAPER },
  shoe(72, 466),
  shoe(206, 472),
  { path: 'M108 300 L190 300 L214 360 L170 376 L148 340 L118 382 L78 360 Z', fill: INK, line: 6 },
  { path: 'M152 138 L152 172', thickness: 24, fill: PAPER },
  { path: 'M112 170 Q148 152 186 170 Q199 246 192 318 Q150 328 106 318 Q98 240 112 170 Z', fill: ACCENT, line: 6 },
  { path: 'M112 228 L194 228 M108 250 L195 250', line: 6 },
];

/** Reaches for the ball, over their head. */
export const SMASHING_PLAYER: Mark[] = [
  ...racketAt(268, 46, 0.5),
  { path: 'M178 190 Q226 180 236 108', thickness: 20, fill: PAPER },
  ...PLAYING_BODY,
  { path: 'M118 192 Q70 220 58 176', thickness: 20, fill: PAPER },
  SKULL,
  {
    path: 'M106 90 Q96 40 152 34 Q196 36 198 72 Q170 74 150 66 Q144 82 140 98 L128 100 Q126 122 118 118 Q108 108 106 90 Z',
    fill: INK,
    line: 4,
  },
  { path: 'M106 82 Q150 66 197 80', line: 11, ink: PAPER },
  ...BARE_EAR,
  ...FACE,
];

/** Waits for the ball on the other side of the net. */
export const WAITING_PLAYER: Mark[] = [
  ...PLAYING_BODY,
  SKULL,
  { path: 'M108 96 Q82 96 66 138 Q88 138 112 120 Z', fill: INK, line: 4 },
  { path: 'M106 94 Q96 40 152 34 Q196 36 198 72 Q170 74 150 66 Q144 82 140 98 L128 100 Z', fill: INK, line: 4 },
  ...BARE_EAR,
  ...FACE,
  ...racketAt(252, 196, 0.9),
  { path: 'M120 192 Q124 262 196 244', thickness: 20, fill: PAPER },
];

/** What a camera shows while it films. */
export const RECORDING: Mark[] = [
  { path: 'M66 -8 L178 -8 L178 34 L66 34 Z', fill: INK, line: 5 },
  { path: ovalPath({ x: 84, y: 13, width: 18, height: 18 }), fill: ACCENT },
  { path: 'M104 25 L104 1 Q119 0 118 8 Q117 14 104 14 L119 25', line: 5, ink: PAPER },
  { path: 'M143 1 L129 1 L129 25 L143 25 M129 13 L140 13', line: 5, ink: PAPER },
  { path: 'M169 4 Q153 -4 153 13 Q153 30 169 22', line: 5, ink: PAPER },
];
