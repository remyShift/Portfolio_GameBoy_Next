import { BARE_EAR, FACE, SKULL } from './heads';
import { ACCENT, INK, type Mark, PAPER } from './marks';
import { ovalPath } from './paths';

const NECK: Mark = { path: 'M152 138 L152 172', thickness: 24, fill: PAPER };
const BUST = 'M112 170 Q148 152 186 170 Q198 250 192 340 L108 340 Q98 246 112 170 Z';
const EYEBROW: Mark = { path: 'M175 86 Q183 81 191 86', line: 4 };

const hand = (x: number, y: number): Mark => ({
  path: ovalPath({ x, y, width: 27, height: 29 }),
  fill: PAPER,
  line: 4.5,
});

/** Long hair, a bright sweater, and an arm that waves at who comes in. */
export const WAVING_COLLEAGUE: Mark[] = [
  { path: 'M108 70 Q84 130 96 200 Q120 214 146 200 L150 90 Z', fill: INK, line: 5 },
  NECK,
  { path: 'M180 196 Q222 210 232 152', thickness: 24, fill: ACCENT },
  hand(234, 134),
  { path: 'M226 124 L222 104 M235 121 L235 100 M243 124 L249 105', line: 9 },
  { path: 'M226 124 L222 106 M235 121 L235 102 M243 124 L248 107', line: 4, ink: PAPER },
  { path: BUST, fill: ACCENT, line: 6 },
  { path: 'M126 162 Q148 192 180 164', line: 4 },
  SKULL,
  ...FACE,
  EYEBROW,
  {
    path: 'M106 150 Q92 60 128 36 Q164 18 192 44 Q200 56 198 68 Q168 70 152 56 Q140 80 136 110 L132 170 Q114 176 104 172 Z',
    fill: INK,
    line: 5,
  },
  { path: 'M124 60 Q134 44 152 42 M114 100 Q112 130 116 152', line: 3.5, ink: PAPER },
];

/** Curls, a beard and glasses. */
export const BEARDED_COLLEAGUE: Mark[] = [
  NECK,
  { path: BUST, fill: PAPER, line: 6 },
  { path: 'M106 232 L195 232 M104 256 L195 256 M105 280 L195 280', line: 8 },
  SKULL,
  { path: 'M126 118 Q128 160 172 168 Q204 164 200 124 Q186 128 174 124 Q146 132 140 104 Z', fill: INK, line: 4 },
  { path: 'M176 140 Q186 145 194 139', line: 4, ink: PAPER },
  ...BARE_EAR,
  { path: ovalPath({ x: 184, y: 102, width: 9, height: 14 }), fill: INK },
  { path: ovalPath({ x: 183, y: 103, width: 30, height: 28 }), line: 4.5 },
  { path: 'M168 101 L140 98', line: 4 },
  {
    path: 'M108 104 Q92 92 102 76 Q92 58 110 48 Q112 28 134 32 Q146 16 164 28 Q184 20 192 38 Q208 46 200 64 Q184 72 168 62 Q156 76 142 72 L138 94 L126 98 Z',
    fill: ACCENT,
    line: 5,
  },
  { path: 'M124 60 Q128 48 140 52 M156 46 Q166 38 174 48 M116 80 Q124 74 130 82', line: 3.5 },
  { path: 'M118 196 Q84 250 110 318', thickness: 24, fill: PAPER },
];

/** The name that waits on the empty chair, written by hand on a sheet. */
export const NAME_ON_A_SHEET: Mark[] = [
  { path: 'M84 350 L216 346 L218 404 L86 408 Z', fill: PAPER, line: 5 },
  { path: 'M98 396 L97 366 Q115 362 114 374 Q113 382 98 382 L115 395', line: 6.5 },
  { path: 'M137 365 L122 366 L123 394 L138 393 M123 380 L134 379 M128 359 L135 353', line: 6.5 },
  { path: 'M146 393 L146 365 L156 381 L166 364 L167 392', line: 6.5 },
  { path: 'M174 364 L182 377 L190 362 M182 377 L182 391', line: 6.5 },
  { path: 'M198 367 Q200 359 207 362 Q213 367 205 375 L204 380 M204 389 L204.100 389', line: 6.5 },
];
