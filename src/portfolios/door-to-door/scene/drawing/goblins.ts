import { SKULL } from './heads';
import { ACCENT, INK, type Mark, PAPER } from './marks';
import { ovalPath, placeMarks } from './paths';

const GOBLIN: Mark[] = [
  { path: 'M-12 -56 L-30 -14', thickness: 13, fill: ACCENT },
  { path: 'M12 -56 L24 -20', thickness: 13, fill: ACCENT },
  { path: 'M-44 -2 L-40 -16 L-18 -14 L-16 -2 Z', fill: INK, line: 4 },
  { path: 'M14 -8 L22 -22 L42 -14 L40 -2 Z', fill: INK, line: 4 },
  { path: 'M-24 -112 L24 -112 L31 -50 L16 -58 L2 -46 L-14 -58 L-31 -50 Z', fill: INK, line: 5 },
  { path: 'M-26 -148 L-80 -172 L-32 -120 Z', fill: ACCENT, line: 5 },
  { path: 'M26 -148 L80 -172 L32 -120 Z', fill: ACCENT, line: 5 },
  { path: ovalPath({ x: 0, y: -136, width: 80, height: 66 }), fill: ACCENT, line: 5.5 },
  { path: ovalPath({ x: -15, y: -142, width: 21, height: 23 }), fill: PAPER, line: 4 },
  { path: ovalPath({ x: 17, y: -142, width: 21, height: 23 }), fill: PAPER, line: 4 },
  { path: ovalPath({ x: -18, y: -140, width: 7, height: 9 }), fill: INK },
  { path: ovalPath({ x: 14, y: -140, width: 7, height: 9 }), fill: INK },
  { path: 'M-30 -160 L-8 -152 M32 -160 L10 -152', line: 5 },
  { path: 'M-20 -120 Q0 -104 22 -122 L16 -113 L9 -116 L2 -109 L-5 -114 L-12 -112 Z', fill: PAPER, line: 4 },
];
const RAISED_ARMS: Mark[] = [
  { path: 'M-24 -104 Q-52 -150 -40 -204', thickness: 13, fill: ACCENT },
  { path: 'M24 -104 Q52 -150 40 -204', thickness: 13, fill: ACCENT },
];

const GRANDPA_HEAD: Mark[] = [
  SKULL,
  { path: ovalPath({ x: 116, y: 104, width: 30, height: 44 }), fill: PAPER, line: 4.5 },
  { path: 'M124 118 Q116 176 160 198 Q204 178 202 122 Q184 132 172 122 Q148 130 140 108 Z', fill: PAPER, line: 5 },
  { path: 'M140 148 Q146 168 158 178 M166 148 Q172 164 168 180', line: 3.5 },
  { path: ovalPath({ x: 188, y: 134, width: 15, height: 13 }), fill: INK },
  { path: ovalPath({ x: 183, y: 98, width: 29, height: 27 }), fill: PAPER, line: 4.5 },
  { path: ovalPath({ x: 184, y: 98, width: 8, height: 10 }), fill: INK },
  { path: 'M168 96 L132 92', line: 4 },
  { path: 'M168 76 Q182 66 196 78', line: 6 },
];

/** Two goblins run away with a grandpa, who does not agree. */
export const KIDNAPPED_GRANDPA: Mark[] = [
  ...placeMarks(RAISED_ARMS, { x: 92, y: 494, turn: 0 }),
  ...placeMarks(RAISED_ARMS, { x: 222, y: 494, turn: 0 }),
  { path: 'M214 264 L282 262', thickness: 25, fill: INK },
  { path: 'M212 252 Q248 236 262 196', thickness: 25, fill: INK },
  { path: 'M280 240 L300 238 Q306 262 298 282 L282 282 Z', fill: ACCENT, line: 5 },
  { path: 'M246 190 L262 174 L286 190 L278 204 Z', fill: ACCENT, line: 5 },
  { path: 'M112 222 Q166 208 218 228 L218 284 Q160 296 112 282 Z', fill: PAPER, line: 6 },
  { path: 'M134 218 L134 286 M156 216 L156 288 M178 218 L178 288 M200 222 L200 287', line: 7 },
  ...placeMarks(GRANDPA_HEAD, { x: -34, y: 408, turn: -Math.PI / 2 }),
  { path: 'M168 148 L214 74 Q222 58 208 52 Q196 48 190 60', line: 14 },
  { path: 'M168 148 L214 74 Q222 58 208 52 Q196 48 190 60', line: 5, ink: ACCENT },
  { path: 'M148 232 Q176 196 168 156', thickness: 21, fill: PAPER },
  { path: ovalPath({ x: 170, y: 146, width: 27, height: 27 }), fill: PAPER, line: 4.5 },
  ...placeMarks(GOBLIN, { x: 92, y: 494, turn: 0 }),
  ...placeMarks(GOBLIN, { x: 222, y: 494, turn: 0 }),
];
