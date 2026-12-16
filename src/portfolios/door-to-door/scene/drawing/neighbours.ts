import { BARE_EAR, FACE, SKULL } from './heads';
import { ACCENT, INK, type Mark, PAPER } from './marks';
import { ovalPath } from './paths';

const fluffySlipper = (x: number): Mark[] => [
  {
    path: `M${x - 20} 494 L${x - 20} 476 Q${x - 4} 462 ${x + 18} 472 Q${x + 34} 480 ${x + 32} 494 Z`,
    fill: INK,
    line: 5,
  },
  { path: ovalPath({ x: x + 16, y: 472, width: 22, height: 19 }), fill: PAPER, line: 4 },
];

const TURBAN: Mark[] = [
  {
    path: 'M106 92 Q88 52 118 30 Q124 2 160 6 Q204 4 206 44 Q210 62 198 76 Q156 56 122 84 L118 98 Z',
    fill: ACCENT,
    line: 6,
  },
  { path: 'M120 72 Q134 34 182 30 M126 40 Q142 22 168 18 M150 62 Q176 44 200 54', line: 4 },
];

/** The cold that spills out of a freezer, along the ground. */
export const COLD_AIR: Mark[] = [
  {
    path: 'M28 494 Q2 486 18 466 Q22 440 52 448 Q66 420 98 436 Q124 426 134 450 Q160 442 172 462 Q200 456 206 478 Q210 494 190 494 Z',
    fill: PAPER,
    line: 5,
  },
  { path: 'M44 474 Q56 462 70 472 M100 458 Q114 450 124 464 M146 478 Q158 470 168 480', line: 3.5 },
];

/** Just out of the shower, with a towel around her hair and a mug in her hand. */
export const CLIENT_IN_BATHROBE: Mark[] = [
  { path: 'M130 424 L130 470', thickness: 20, fill: PAPER },
  { path: 'M172 424 L174 470', thickness: 20, fill: PAPER },
  ...fluffySlipper(126),
  ...fluffySlipper(172),
  // The arm that holds the mug, behind the robe.
  { path: 'M176 198 Q208 262 214 232', thickness: 27, fill: PAPER },
  { path: 'M152 138 L152 172', thickness: 24, fill: PAPER },
  { path: 'M110 172 Q148 150 188 172 Q198 260 216 428 Q150 446 82 428 Q100 260 110 172 Z', fill: PAPER, line: 6 },
  { path: 'M85 408 Q150 426 213 408', line: 3.5 },
  { path: 'M158 300 Q168 360 164 432', line: 4 },
  {
    path: 'M118 340 L118.100 340 M136 386 L136.100 386 M112 384 L112.100 384 M194 350 L194.100 350 M184 392 L184.100 392 M140 338 L140.100 338',
    line: 9,
    ink: ACCENT,
  },
  { path: 'M132 150 Q136 220 164 286 L180 270 Q152 210 152 162 Z', fill: ACCENT, line: 4.5 },
  { path: 'M176 154 Q184 220 162 286 L150 262 Q166 210 164 166 Z', fill: ACCENT, line: 4.5 },
  { path: 'M102 284 Q150 302 200 284 L202 302 Q150 320 99 302 Z', fill: INK, line: 4 },
  { path: 'M164 304 Q186 326 180 362 M162 306 Q152 332 158 358', line: 9 },
  SKULL,
  ...BARE_EAR,
  ...FACE,
  { path: 'M186 92 L197 87 M175 90 Q184 84 192 90', line: 3.5 },
  ...TURBAN,
  { path: 'M206 186 L238 186 L235 226 Q222 232 209 226 Z', fill: ACCENT, line: 5 },
  { path: 'M236 194 Q252 196 249 207 Q246 217 234 215', line: 5 },
  { path: 'M216 178 Q210 170 216 163 M230 178 Q224 168 231 160 Q237 152 231 144', line: 3.5 },
  { path: ovalPath({ x: 209, y: 212, width: 22, height: 24 }), fill: PAPER, line: 4.5 },
  // The other one, on her hip.
  { path: 'M118 194 Q60 244 106 290', thickness: 27, fill: PAPER },
  { path: ovalPath({ x: 112, y: 292, width: 24, height: 22 }), fill: PAPER, line: 4.5 },
];
