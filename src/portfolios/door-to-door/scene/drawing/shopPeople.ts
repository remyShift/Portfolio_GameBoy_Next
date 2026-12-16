import { BARE_EAR, FACE, SKULL } from './heads';
import { ACCENT, INK, type Mark, PAPER } from './marks';
import { ovalPath } from './paths';

const NECK: Mark = { path: 'M152 138 L152 172', thickness: 24, fill: PAPER };
const hand = (x: number, y: number): Mark => ({
  path: ovalPath({ x, y, width: 27, height: 27 }),
  fill: PAPER,
  line: 4.5,
});

/** Reads the label of a bottle, with a full bag on her arm. */
export const SHOPPER: Mark[] = [
  { path: 'M134 400 L130 470', thickness: 22, fill: PAPER },
  { path: 'M168 400 L172 470', thickness: 22, fill: PAPER },
  { path: 'M110 494 L112 470 L140 468 Q164 480 162 494 Z', fill: INK, line: 4 },
  { path: 'M152 494 L154 470 L182 468 Q206 480 204 494 Z', fill: INK, line: 4 },
  { path: 'M178 196 Q220 246 226 214', thickness: 23, fill: INK, ink: PAPER },
  NECK,
  { path: 'M112 170 Q148 152 186 170 Q196 250 216 408 Q150 424 84 408 Q104 250 112 170 Z', fill: INK, line: 6 },
  { path: 'M128 162 Q148 190 180 164', line: 4.5, ink: PAPER },
  { path: 'M106 274 Q150 286 196 274', line: 5, ink: ACCENT },
  { path: 'M104 100 Q76 70 92 48 Q112 30 130 46 Z', fill: INK, line: 5 },
  SKULL,
  {
    path: 'M106 96 Q98 36 152 34 Q196 38 198 74 Q166 76 148 62 Q142 84 138 100 L126 100 Q124 122 116 118 Z',
    fill: INK,
    line: 4,
  },
  { path: 'M112 66 L126 76', line: 5, ink: ACCENT },
  ...BARE_EAR,
  ...FACE,
  { path: 'M216 150 L246 150 L246 206 L216 206 Z', fill: ACCENT, line: 5 },
  { path: 'M223 150 L223 134 L239 134 L239 150', fill: PAPER, line: 5 },
  { path: 'M222 170 L240 170 M222 182 L240 182', line: 4 },
  hand(220, 204),
  { path: 'M62 318 Q64 282 90 282 Q116 282 116 318', line: 5.5 },
  { path: 'M40 318 L138 318 L132 404 L46 404 Z', fill: PAPER, line: 6 },
  { path: 'M89 346 L89.100 346', line: 26, ink: ACCENT },
  { path: 'M89 358 L89 384 M89 374 Q104 374 106 362 M89 380 Q74 380 72 368', line: 5 },
  { path: 'M120 192 Q84 230 90 284', thickness: 24, fill: INK, ink: PAPER },
  hand(90, 290),
];

/** In overalls and a hard hat, with both arms up to hold what is hung on the wall. */
export const WORKER: Mark[] = [
  { path: 'M134 318 Q132 390 128 460', thickness: 30, fill: PAPER },
  { path: 'M166 318 Q176 370 170 430', thickness: 30, fill: PAPER },
  { path: 'M106 494 L108 466 L144 466 Q162 480 160 494 Z', fill: INK, line: 4 },
  { path: 'M150 462 L152 436 L188 436 Q206 448 204 462 Z', fill: INK, line: 4 },
  { path: 'M180 188 Q222 168 240 110', thickness: 22, fill: INK, ink: PAPER },
  hand(242, 100),
  NECK,
  { path: 'M112 170 Q148 152 186 170 Q199 250 191 334 Q150 346 109 334 Q98 246 112 170 Z', fill: INK, line: 6 },
  { path: 'M120 236 L182 236 L192 334 Q150 346 109 334 Z', fill: PAPER, line: 5 },
  { path: 'M126 236 L122 168 M176 236 L178 168', line: 9, ink: PAPER },
  { path: 'M136 254 L166 254 L164 280 L138 280 Z', line: 4 },
  SKULL,
  ...BARE_EAR,
  ...FACE,
  { path: 'M100 78 Q98 22 152 20 Q200 22 202 74 L220 78 Q222 88 208 88 L96 86 Q92 80 100 78 Z', fill: ACCENT, line: 6 },
  { path: 'M140 22 Q134 48 136 76 M164 22 Q172 48 170 76', line: 4.5 },
  { path: 'M120 192 Q158 250 208 202', thickness: 22, fill: INK, ink: PAPER },
  hand(218, 194),
];
