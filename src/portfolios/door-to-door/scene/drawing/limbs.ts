import { type Mark, PAPER, type Tint, ACCENT } from './marks';
import { ovalPath, type Place, placeMarks } from './paths';

/** The drawings of both arms in one kind of sleeve. The near one hangs, or holds something against the body. */
export interface Sleeves {
  far: { hanging: Mark[]; ringing: Mark[] };
  near: { hanging: Mark[]; tucked: Mark[]; raised: Mark[] };
}

const SKIN = 15;

const fist = (x: number, y: number): Mark[] => [
  {
    path: `M${x - 13} ${y - 8} Q${x - 13} ${y - 15} ${x} ${y - 15} Q${x + 13} ${y - 15} ${x + 13} ${y - 5} Q${x + 14} ${y + 13} ${x} ${y + 13} Q${x - 14} ${y + 13} ${x - 13} ${y - 8} Z`,
    fill: PAPER,
    line: 4.5,
  },
  { path: `M${x - 4} ${y + 1} L${x - 4} ${y + 11} M${x + 5} ${y + 1} L${x + 5} ${y + 11}`, line: 3 },
];

/** A hand seen from afar, or closed on something. */
export const handAt = (x: number, y: number): Mark => ({
  path: ovalPath({ x, y, width: 27, height: 28 }),
  fill: PAPER,
  line: 4.5,
});

const POINTING_HAND: Mark[] = [
  { path: 'M262 146 L287 133', thickness: 9, fill: PAPER },
  {
    path: 'M247 140 Q254 132 264 137 Q272 143 268 153 Q262 165 251 161 Q240 154 247 140 Z',
    fill: PAPER,
    line: 4.5,
  },
  { path: 'M262 151 Q258 147 252 149', line: 3 },
];

const FAR_HAND: Mark = { path: 'M214 262 L217 278', thickness: 14, fill: PAPER };

export function shortSleeves(cloth: Tint): Sleeves {
  return {
    far: {
      hanging: [
        { path: 'M178 190 Q204 230 216 276', thickness: SKIN, fill: PAPER },
        { path: 'M176 188 Q190 206 198 226', thickness: 23, fill: cloth },
      ],
      ringing: [
        { path: 'M196 198 Q232 196 254 154', thickness: SKIN, fill: PAPER },
        { path: 'M178 190 Q194 198 212 198', thickness: 23, fill: cloth },
        ...POINTING_HAND,
      ],
    },
    near: {
      hanging: [
        { path: 'M98 226 Q84 256 84 288', thickness: SKIN, fill: PAPER },
        { path: 'M120 190 Q104 208 96 234', thickness: 24, fill: cloth },
        ...fist(84, 292),
      ],
      tucked: [
        { path: 'M94 234 Q82 300 130 312', thickness: SKIN, fill: PAPER },
        { path: 'M120 190 Q102 208 97 236', thickness: 24, fill: cloth },
        ...fist(142, 313),
      ],
      raised: [],
    },
  };
}

export function longSleeves(cloth: Tint): Sleeves {
  return {
    far: {
      hanging: [FAR_HAND, { path: 'M176 190 Q202 226 212 258', thickness: 22, fill: cloth }],
      ringing: [{ path: 'M178 190 Q226 202 248 160', thickness: 21, fill: cloth }, ...POINTING_HAND],
    },
    near: {
      hanging: [...fist(84, 292), { path: 'M120 190 Q88 226 85 272', thickness: 23, fill: cloth }],
      tucked: [...fist(144, 313), { path: 'M120 190 Q56 296 126 312', thickness: 23, fill: cloth }],
      raised: [...fist(206, 196), { path: 'M120 190 Q118 262 192 206', thickness: 23, fill: cloth }],
    },
  };
}

type LegPose = 'standing' | 'striding' | 'passing';
export type Legs = Record<LegPose, { trailing: Mark[]; leading: Mark[] }>;

export type Shoe = (foot: Place) => Mark[];

export function legsIn(cloth: Tint, shoe: Shoe): Legs {
  const leg = (path: string, foot: Place): Mark[] => [{ path, thickness: 32, fill: cloth }, ...shoe(foot)];
  return {
    standing: {
      trailing: leg('M134 318 Q130 390 128 468', { x: 128, y: 484, turn: 0 }),
      leading: leg('M164 318 Q168 390 172 468', { x: 172, y: 484, turn: 0 }),
    },
    striding: {
      trailing: leg('M134 318 Q112 390 66 448', { x: 62, y: 461, turn: 0.5 }),
      leading: leg('M164 318 Q206 378 204 466', { x: 206, y: 480, turn: -0.12 }),
    },
    passing: {
      trailing: leg('M134 318 Q156 392 118 452', { x: 112, y: 466, turn: 0.42 }),
      leading: leg('M164 318 Q160 392 160 468', { x: 160, y: 484, turn: 0 }),
    },
  };
}

const drawnBy =
  (marks: Mark[]): Shoe =>
  (foot) =>
    placeMarks(marks, foot);

export const PLAIN_SHOE: Shoe = drawnBy([
  { path: 'M-17 -15 L9 -17 Q22 -8 37 -5 Q44 0 41 10 L-18 10 Z', fill: PAPER, line: 5 },
  { path: 'M-18 4 L42 4', line: 4 },
]);

export const SNEAKER: Shoe = drawnBy([
  { path: 'M-19 -22 Q-8 -26 10 -24 Q18 -10 37 -7 Q47 -2 45 10 L-20 10 Z', fill: ACCENT, line: 5 },
  { path: 'M-21 2 L46 2 L45 11 Q12 13 -20 11 Z', fill: PAPER, line: 4 },
  { path: 'M10 -14 L19 -19 M17 -8 L26 -13', line: 3.5 },
  { path: 'M-12 -4 Q0 -2 8 -12', line: 3.5 },
]);
