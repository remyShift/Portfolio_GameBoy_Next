import type { CareerStep } from '@/portfolios/gameboy/mountain/trail';
import { INK, LAMP, RED, SUN, WHITE } from './colors';
import { CAREER_POINTS, STOP_POINTS } from './geography';
import type { Pixels, Point, Shape } from './pixels';

const FROM_STOP_TO_LANDMARK = 52;
const TEXT_LINE = '#9cb0c0';
const CODE = '#6cdc8c';
const DOOR = '#8f5733';

/** What stands beside a step: shapes with an outline, then details laid over them. */
interface Landmark {
  shapes: readonly Shape[];
  details: readonly Shape[];
}

const POOL: Landmark = {
  shapes: [[-15, -9, 30, 10, '#e9f1f3', 2]],
  details: [
    [-12, -7, 24, 6, '#2f8fd0'],
    [8, -15, 1, 8, INK],
    [12, -15, 1, 8, INK],
    [8, -13, 5, 1, INK],
  ],
};

const DRAWERS = [-21, -14, -7].flatMap((y) => [-12, 1].map((x) => [x, y] as const));

const LANDMARKS: Record<CareerStep, Landmark> = {
  kasten: {
    shapes: [[-15, -24, 30, 24, DOOR, 1]],
    details: DRAWERS.flatMap(([x, y]): Shape[] => [
      [x, y, 11, 6, '#c98f55'],
      [x + 3, y + 1, 5, 2, WHITE],
      [x + 5, y + 4, 1, 1, INK],
    ]),
  },
  talk: {
    shapes: [
      [-15, -26, 30, 18, WHITE],
      [-5, -8, 10, 8, '#b07a48', 1],
    ],
    details: [
      [-12, -22, 14, 2, RED],
      [-12, -18, 20, 1, TEXT_LINE],
      [-12, -15, 16, 1, TEXT_LINE],
      [0, -13, 1, 6, INK],
      [-1, -15, 3, 3, INK],
    ],
  },
  'e-commerce': {
    shapes: [[-14, -18, 28, 18, '#fff8ea']],
    details: [
      ...[-16, -10, -3, 3, 10].map((x, index): Shape => [x, -24, 7, 9, index % 2 ? WHITE : RED, 1]),
      [-16, -25, 33, 1, INK],
      [-10, -12, 10, 8, '#9cd0ec'],
      [4, -12, 7, 12, DOOR],
    ],
  },
  kicksfolio: {
    shapes: [
      [-11, -27, 8, 8, RED, 1],
      [-11, -22, 22, 6, RED, 1],
      [-12, -17, 24, 3, WHITE, 1],
      [-15, -11, 30, 11, SUN],
      [-17, -14, 34, 4, '#e0902a'],
    ],
    details: [
      [-2, -22, 2, 2, WHITE],
      [2, -21, 2, 2, WHITE],
      [-5, -8, 10, 4, WHITE],
    ],
  },
  spash: {
    shapes: [
      [-12, -24, 16, 16, '#2f8fd0', 4],
      [-6, -8, 4, 8, '#34405a'],
      [8, -6, 6, 6, '#e3ee3c', 2],
    ],
    details: [-20, -16, -12].flatMap((y) => [-9, -5, -1].map((x): Shape => [x, y, 2, 2, INK])),
  },
  'le-wagon': {
    shapes: [[-16, -20, 32, 15, RED, 2]],
    details: [
      ...[-13, -3, 7].map((x): Shape => [x, -17, 7, 6, LAMP]),
      [-16, -8, 32, 2, '#8c1d2b'],
      ...[-13, 5].flatMap((x): Shape[] => [
        [x, -7, 8, 8, INK, 2],
        [x + 3, -4, 2, 2, WHITE],
      ]),
    ],
  },
  ada: {
    shapes: [
      [-13, -22, 26, 17, '#34405a', 1],
      [-16, -5, 32, 5, TEXT_LINE, 1],
    ],
    details: [
      [-11, -20, 22, 13, '#0f2430'],
      [-8, -17, 8, 1, CODE],
      [-8, -14, 13, 1, CODE],
      [-8, -11, 6, 1, CODE],
    ],
  },
  'second-piscine': POOL,
  'first-piscine': POOL,
  maximo: {
    shapes: [[-14, -20, 28, 20, '#fbf3e4']],
    details: [
      [-4, -14, 9, 14, DOOR],
      [2, -8, 1, 2, '#ffd23d'],
      [-11, -14, 5, 5, LAMP],
      [7, -14, 5, 5, LAMP],
    ],
  },
};

export function paintLandmarks(pixels: Pixels) {
  for (const [step, [stopX, y]] of CAREER_POINTS) {
    paintLandmark(pixels, step, [stopX + FROM_STOP_TO_LANDMARK, y]);
  }
  paintRoof(pixels, STOP_POINTS.maximo);
}

/** What stands beside a step, from its bottom middle. */
export function paintLandmark(pixels: Pixels, step: CareerStep, [x, y]: Point) {
  const { shapes, details } = LANDMARKS[step];
  pixels.figure(INK, [x, y], shapes);
  for (const [left, top, width, height, color, corner] of details) {
    pixels.rounded(color, [x + left, y + top, width, height], corner);
  }
}

function paintRoof({ polygon }: Pixels, [stopX, y]: Point) {
  const x = stopX + FROM_STOP_TO_LANDMARK;
  const roofAs = (color: string, half: number, [top, bottom]: Point) =>
    polygon(color, [
      [x - half, y - bottom],
      [x, y - top],
      [x + half, y - bottom],
    ]);
  roofAs(INK, 20, [36, 18]);
  roofAs(RED, 16, [33, 19]);
}

/** The water of both pools moves a little at each beat. */
export function paintWater({ fill }: Pixels, viewTop: number, beat: number) {
  for (const step of ['second-piscine', 'first-piscine'] as const) {
    const [stopX, y] = STOP_POINTS[step];
    const x = stopX + FROM_STOP_TO_LANDMARK + (beat % 2) * 3;
    fill('#bfe6ff', [x - 9, y - viewTop - 5, 6, 1]);
    fill('#bfe6ff', [x + 1, y - viewTop - 3, 6, 1]);
  }
}
