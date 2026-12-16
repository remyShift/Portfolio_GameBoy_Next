import { FACE, SKULL } from './heads';
import { ACCENT, INK, type Mark, PAPER } from './marks';
import { ovalPath } from './paths';

const CARD: Mark[] = [
  { path: 'M196 196 L272 184 L280 236 L204 248 Z', fill: PAPER, line: 5 },
  { path: 'M199 210 L273 198', line: 5, ink: ACCENT },
  { path: 'M208 222 L264 213 M210 234 L246 228', line: 4 },
];

/** Behind his desk, with a moustache, an eyeshade, and the card that was asked for. */
export const ARCHIVIST: Mark[] = [
  { path: 'M152 138 L152 172', thickness: 24, fill: PAPER },
  { path: 'M112 170 Q148 152 186 170 Q198 250 194 344 L106 344 Q98 246 112 170 Z', fill: PAPER, line: 6 },
  {
    path: 'M122 164 L136 344 L106 344 Q98 246 112 170 Z M182 166 L176 344 L194 344 Q199 250 186 170 Z',
    fill: INK,
    line: 4,
  },
  { path: 'M158 186 L178 174 L178 198 Z M158 186 L140 176 L140 198 Z', fill: ACCENT, line: 4.5 },
  { path: 'M158 216 L158.100 216 M158 246 L158.100 246 M158 276 L158.100 276', line: 8 },
  SKULL,
  { path: ovalPath({ x: 118, y: 106, width: 34, height: 48 }), fill: PAPER, line: 4.5 },
  { path: ovalPath({ x: 136, y: 110, width: 17, height: 24 }), fill: PAPER, line: 4.5 },
  ...FACE,
  { path: ovalPath({ x: 184, y: 102, width: 30, height: 28 }), line: 4.5 },
  { path: 'M169 101 L142 102', line: 4 },
  { path: 'M162 130 Q178 116 196 124 Q214 124 218 138 Q200 142 190 134 Q176 144 162 130 Z', fill: INK, line: 4 },
  { path: 'M104 76 Q150 60 200 70 L248 92 Q244 102 230 100 Q168 88 106 94 Z', fill: ACCENT, line: 5.5 },
  ...CARD,
  { path: 'M120 194 Q90 290 196 236', thickness: 24, fill: PAPER },
  { path: 'M104 232 L130 240', line: 9 },
  { path: ovalPath({ x: 204, y: 232, width: 28, height: 27 }), fill: PAPER, line: 4.5 },
];
