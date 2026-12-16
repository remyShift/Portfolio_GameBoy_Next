import { INK, type Lettering, type Mark, PAPER, ACCENT } from './marks';
import { ovalPath, placeAt } from './paths';

export const FROZEN_FOOD: Lettering = { text: 'SURGELÉS', x: 84, y: 372, size: 31, ink: INK };

export const COOLER: Mark[] = [
  { path: 'M50 314 Q52 286 84 286 Q116 286 118 314', line: 6 },
  {
    path: 'M26 312 L142 312 Q150 312 150 320 L150 392 Q150 400 142 400 L26 400 Q18 400 18 392 L18 320 Q18 312 26 312 Z',
    fill: PAPER,
    line: 6,
  },
  { path: 'M18 337 L150 337', line: 5 },
  { path: 'M74 331 L94 331 L94 345 L74 345 Z', fill: ACCENT, line: 4 },
];

export const COOLER_WITH_KEYBOARD: Mark[] = [
  { path: 'M92 318 L112 244 L150 254 L132 330 Z', fill: PAPER, line: 5 },
  { path: 'M117 257 L141 263 M114 269 L138 275 M111 281 L135 287 M108 293 L132 299', line: 6.5 },
  { path: 'M124 254 L110 306 M134 256 L120 310', line: 3, ink: PAPER },
  ...COOLER,
];

export const MESSENGER_BAG: Mark[] = [
  { path: 'M182 176 Q130 220 92 300', line: 13 },
  { path: 'M182 176 Q130 220 92 300', line: 5, ink: ACCENT },
  {
    path: 'M48 296 L134 296 Q140 296 140 302 L140 366 Q140 374 132 374 L50 374 Q42 374 42 366 L42 302 Q42 296 48 296 Z',
    fill: ACCENT,
    line: 6,
  },
  { path: 'M42 298 L140 298 L140 336 Q92 352 42 336 Z', fill: PAPER, line: 5 },
  { path: 'M82 334 L100 334 L100 352 L82 352 Z', fill: INK, line: 3 },
];

const THICK_LAPTOP_SHELL: Mark[] = [
  { path: 'M70 214 L182 214 Q190 214 190 222 L190 286 L62 286 L62 222 Q62 214 70 214 Z', fill: PAPER, line: 6 },
  { path: 'M58 286 L194 286 L194 304 Q194 312 186 312 L66 312 Q58 312 58 304 Z', fill: INK, line: 6 },
  { path: 'M162 299 L168 299 M176 299 L184 299', line: 5, ink: PAPER },
  { path: 'M70 299 L90 299', line: 5, ink: ACCENT },
];
const ROUND_LOGO: Mark = { path: ovalPath({ x: 142, y: 250, width: 24, height: 24 }), line: 4.5 };

export const THICK_LAPTOP: Mark[] = [...THICK_LAPTOP_SHELL, ROUND_LOGO];

const STAR = 'M0 -13 L4 -4 L13 -3 L6 3 L8 13 L0 8 L-8 13 L-6 3 L-13 -3 L-4 -4 Z';
const BOLT = 'M4 -15 L-9 3 L-1 3 L-4 15 L9 -4 L1 -4 Z';

const FIRST_STICKER: Mark = { path: placeAt({ x: 173, y: 232, turn: 0.2 }, STAR), fill: ACCENT, line: 4 };

export const THICK_LAPTOP_WITH_STICKER: Mark[] = [...THICK_LAPTOP, FIRST_STICKER];

export const LAPTOP_AND_SHOEBOX: Mark[] = [
  ...THICK_LAPTOP_WITH_STICKER.map((mark) => ({ ...mark, path: placeAt({ x: 4, y: -33, turn: 0 }, mark.path) })),
  { path: 'M56 254 L202 254 L202 308 Q202 314 196 314 L62 314 Q56 314 56 308 Z', fill: ACCENT, line: 6 },
  { path: 'M50 238 L208 238 L208 258 L50 258 Z', fill: PAPER, line: 6 },
  { path: 'M140 268 L154 268 Q160 279 174 281 Q182 284 181 292 L139 292 Z', fill: PAPER, line: 4 },
  { path: 'M139 287 L181 287 M154 275 L160 271', line: 3 },
];

const THIN_LAPTOP_SHELL: Mark[] = [
  { path: 'M72 216 L184 216 Q192 216 192 224 L192 304 L64 304 L64 224 Q64 216 72 216 Z', fill: PAPER, line: 5 },
  { path: 'M60 304 L196 304 Q194 311 186 311 L70 311 Q62 311 60 304 Z', fill: INK, line: 4 },
];

export const THIN_LAPTOP: Mark[] = [...THIN_LAPTOP_SHELL, { ...ROUND_LOGO, fill: ACCENT }];

const STICKERS: Mark[] = [
  { path: placeAt({ x: 176, y: 233, turn: 0.2 }, STAR), fill: ACCENT, line: 4 },
  { path: placeAt({ x: 112, y: 244, turn: 0.15 }, BOLT), fill: ACCENT, line: 4 },
  { path: 'M136 234 L154 232 L157 260 L139 262 Z', fill: PAPER, line: 4 },
  { path: 'M141 238 L151 237 L152 246 L142 247 Z', fill: INK },
  { path: 'M144 255 L144.100 255 M151 252 L151.100 252', line: 4.5 },
  { path: ovalPath({ x: 168, y: 274, width: 25, height: 25 }), fill: INK, line: 4 },
  { path: 'M163 271 L163.100 271 M173 271 L173.100 271', line: 4.5, ink: ACCENT },
  { path: 'M161 277 Q168 285 175 277', line: 3, ink: ACCENT },
  { path: 'M110 270 L144 270 L144 290 L110 290 Z', fill: ACCENT, line: 4 },
  { path: 'M116 280 L138 280', line: 4 },
  { path: ovalPath({ x: 86, y: 240, width: 25, height: 25 }), fill: ACCENT, line: 4 },
  { path: ovalPath({ x: 86, y: 240, width: 7, height: 7 }), fill: INK },
  { path: 'M76 266 L98 266 L98 290 L76 290 Z', fill: PAPER, line: 4 },
  { path: 'M76 266 L87 266 L87 278 L76 278 Z M87 278 L98 278 L98 290 L87 290 Z', fill: INK },
];

export const STICKERED_LAPTOP: Mark[] = [...THIN_LAPTOP_SHELL, ...STICKERS];

/** The same laptop, in the hand that held the cooler. */
export const CARRIED_LAPTOP: Mark[] = STICKERED_LAPTOP.map((mark) => ({
  ...mark,
  path: placeAt({ x: -44, y: 75, turn: 0 }, mark.path),
}));

export const MICROPHONE: Mark[] = [
  { path: 'M207 214 L210 170', thickness: 9, fill: INK },
  { path: ovalPath({ x: 211, y: 160, width: 27, height: 29 }), fill: PAPER, line: 5 },
  { path: 'M204 152 L220 168 M199 162 L212 174 M212 147 L223 158 M219 151 L202 169', line: 2.5 },
  { path: 'M201 177 L219 179', line: 6 },
];
