import { INK, type Mark, PAPER, ACCENT } from './marks';

const NECK: Mark = { path: 'M152 138 L152 172', thickness: 24, fill: PAPER };
const TORSO = 'M112 170 Q148 152 186 170 Q199 250 191 334 Q150 346 109 334 Q98 246 112 170 Z';
const SHORT_TORSO = 'M112 170 Q148 152 186 170 Q199 246 192 318 Q150 328 108 318 Q98 240 112 170 Z';

export const POLO_BODY: Mark[] = [
  NECK,
  { path: TORSO, fill: ACCENT, line: 6 },
  { path: 'M158 186 L160 218', line: 4 },
  { path: 'M165 198 L165.100 198 M166 210 L166.100 210', line: 5 },
  { path: 'M136 157 Q140 172 158 184 L142 196 Q128 180 129 162 Z', fill: ACCENT, line: 4.5 },
  { path: 'M169 157 Q168 172 158 184 L172 194 Q180 178 177 163 Z', fill: ACCENT, line: 4.5 },
  { path: 'M112 322 Q150 333 188 322', line: 3 },
];

export const SWEATSHIRT_BODY: Mark[] = [
  NECK,
  { path: TORSO, fill: ACCENT, line: 6 },
  { path: SHORT_TORSO, fill: PAPER, line: 6 },
  { path: 'M109 304 Q150 314 191 304', line: 4 },
  { path: 'M124 311 L124 318 M140 313 L140 320 M157 313 L157 320 M173 312 L173 319', line: 3 },
  { path: 'M130 166 Q150 198 180 166', line: 4 },
  { path: 'M136 155 Q140 170 157 182 L143 193 Q128 178 129 160 Z', fill: ACCENT, line: 4.5 },
  { path: 'M169 155 Q168 170 157 182 L170 190 Q179 176 177 161 Z', fill: ACCENT, line: 4.5 },
];

export const HOODIE_BODY: Mark[] = [
  { path: 'M112 172 Q100 138 126 134 L172 142 Q190 150 184 172 Z', fill: INK, line: 6 },
  NECK,
  { path: TORSO, fill: INK, line: 6 },
  { path: 'M124 162 Q146 196 178 164', line: 3.5, ink: PAPER },
  { path: 'M146 184 L144 222', line: 4.5, ink: ACCENT },
  { path: 'M162 184 L165 216', line: 4.5, ink: ACCENT },
  { path: 'M126 298 L136 254 L176 254 L184 298 Z', line: 3.5, ink: PAPER },
  { path: 'M110 318 Q150 329 190 318', line: 3.5, ink: PAPER },
];

export const TSHIRT_BODY: Mark[] = [
  NECK,
  { path: TORSO, fill: PAPER, line: 6 },
  { path: 'M132 162 Q150 188 178 164', line: 4 },
  { path: 'M112 324 Q150 335 189 324', line: 3 },
];

export const OVERSHIRT_BODY: Mark[] = [
  NECK,
  { path: TORSO, fill: PAPER, line: 6 },
  { path: 'M136 162 Q152 184 176 164', line: 4 },
  {
    path: 'M128 160 Q118 164 112 170 Q98 246 107 340 Q124 346 146 344 Q152 260 142 200 Z',
    fill: ACCENT,
    line: 5.5,
  },
  { path: 'M174 162 Q182 166 186 170 Q199 250 193 340 Q186 343 179 343 Q184 260 172 200 Z', fill: ACCENT, line: 5.5 },
  { path: 'M130 153 L124 172 L142 202 L146 184 Q136 170 137 156 Z', fill: ACCENT, line: 4.5 },
  { path: 'M172 154 L180 170 L172 200 L164 184 Q170 170 170 158 Z', fill: ACCENT, line: 4.5 },
  { path: 'M112 222 L134 224 L134 248 L123 254 L112 246 Z M112 231 L134 233', line: 3.5 },
];

export const BADGED_OVERSHIRT_BODY: Mark[] = [
  ...OVERSHIRT_BODY,
  { path: 'M140 168 L160 262 L172 168', line: 4 },
  { path: 'M145 262 L177 262 L177 302 L145 302 Z', fill: PAPER, line: 5 },
  { path: 'M145 262 L177 262 L177 274 L145 274 Z', fill: ACCENT, line: 4 },
  { path: 'M153 284 L169 284 M153 293 L164 293', line: 3.5 },
];
