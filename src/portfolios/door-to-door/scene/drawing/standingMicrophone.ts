import { ACCENT, INK, type Mark, PAPER } from './marks';
import { ovalPath } from './paths';

/** On its stand, turned to whoever comes to speak. */
export const STANDING_MICROPHONE: Mark[] = [
  { path: 'M92 494 Q94 478 150 476 Q206 478 208 494 Z', fill: INK, line: 5 },
  { path: 'M150 478 L150 236', line: 11 },
  { path: 'M138 330 L162 330 L162 352 L138 352 Z', fill: ACCENT, line: 5 },
  { path: 'M150 240 L128 250', line: 13 },
  { path: 'M112 268 L136 278 L180 196 L148 180 Z', fill: INK, line: 6 },
  { path: ovalPath({ x: 182, y: 156, width: 82, height: 84 }), fill: PAPER, line: 7 },
  {
    path: 'M150 134 L204 190 M166 118 L220 172 M142 154 L188 198 M214 130 L162 194 M196 116 L146 176 M222 152 L180 198',
    line: 4,
  },
  { path: 'M140 172 L194 198', line: 15 },
  { path: 'M142 172 L192 196', line: 7, ink: ACCENT },
];
