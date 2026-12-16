import { INK, type Mark, PAPER, ACCENT } from './marks';
import { ovalPath } from './paths';

/** Between the body and the head of anybody. */
export const NECK: Mark = { path: 'M152 138 L152 172', thickness: 24, fill: PAPER };

export const SKULL: Mark = {
  path: 'M108 92 Q106 46 152 44 Q194 46 196 84 L213 111 Q212 120 197 119 Q197 150 170 154 Q122 156 108 92 Z',
  fill: PAPER,
  line: 6,
};
export const BARE_EAR: Mark[] = [
  { path: ovalPath({ x: 134, y: 108, width: 18, height: 26 }), fill: PAPER, line: 4.5 },
  { path: 'M132 103 Q138 104 136 112', line: 3 },
];
export const FACE: Mark[] = [
  { path: ovalPath({ x: 184, y: 102, width: 9, height: 14 }), fill: INK },
  { path: 'M172 135 Q182 142 193 134', line: 4 },
];

/** Short dark hair, as it was before the caps. */
export const BARE_HEAD: Mark[] = [
  SKULL,
  {
    path: 'M109 108 Q99 88 106 66 Q114 36 150 35 L158 29 L163 35 L175 30 L178 37 L192 38 L190 45 Q199 52 198 66 Q180 70 160 62 Q153 74 142 78 L140 97 L127 100 L127 130 Q114 122 109 108 Z',
    fill: INK,
    line: 4,
  },
  { path: 'M124 58 Q134 46 150 45 M162 46 Q172 44 181 49', line: 3.5, ink: PAPER },
  ...BARE_EAR,
  { path: 'M175 85 Q183 80 191 85', line: 4 },
  ...FACE,
];

export const CAPPED_HEAD: Mark[] = [
  SKULL,
  { path: 'M106 84 Q100 120 127 136 L126 102 L139 98 L143 80 Z', fill: INK },
  ...BARE_EAR,
  ...FACE,
  {
    path: 'M102 82 Q98 25 152 25 Q196 27 199 73 L245 83 Q248 94 233 96 Q170 88 102 84 Z',
    fill: INK,
    line: 6,
  },
  { path: 'M113 72 Q150 80 197 79', line: 5, ink: ACCENT },
  { path: 'M152 27 Q168 46 168 72', line: 2.5, ink: PAPER },
  { path: 'M146 24 L158 24', line: 6 },
];
