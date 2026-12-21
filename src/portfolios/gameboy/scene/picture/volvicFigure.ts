import type { Climber } from '@/portfolios/gameboy/mountain/climber';
import { isVolvicAwake } from '@/portfolios/gameboy/mountain/volvic';
import { INK, WHITE } from './colors';
import { STOP_POINTS } from './geography';
import type { Pixels, Point, Shape } from './pixels';

const GINGER = '#e8822a';
const STRIPE = '#b85a17';
const NOSE = '#f08c9a';
// On the snow at the left of the tent, where the climber never walks.
const SPOT: Point = [24, STOP_POINTS.camp[1] + 1];

interface Pose {
  shapes: readonly Shape[];
  details: readonly Shape[];
}

/** Curled up, the head on the paws, the tail around the body. */
const ASLEEP: Pose = {
  shapes: [
    [-8, -7, 14, 7, GINGER, 3],
    [2, -9, 9, 8, GINGER, 3],
    [3, -11, 2, 2, GINGER],
    [8, -11, 2, 2, GINGER],
  ],
  details: [
    [-5, -7, 1, 3, STRIPE],
    [-2, -7, 1, 3, STRIPE],
    [6, -9, 1, 2, STRIPE],
    [-7, -2, 9, 2, WHITE, 1],
    [4, -4, 6, 3, WHITE, 1],
    [3, -6, 2, 1, INK],
    [8, -6, 2, 1, INK],
    [6, -4, 2, 1, NOSE],
  ],
};

/** Sitting up, turned towards the tent. */
const AWAKE: Pose = {
  shapes: [
    [-11, -3, 8, 3, GINGER, 1],
    [-6, -10, 9, 10, GINGER, 3],
    [-2, -17, 9, 8, GINGER, 2],
    [-1, -19, 2, 2, GINGER],
    [5, -19, 2, 2, GINGER],
  ],
  details: [
    [-12, -3, 3, 3, WHITE, 1],
    [-5, -9, 1, 4, STRIPE],
    [-3, -9, 1, 3, STRIPE],
    [0, -8, 3, 6, WHITE, 1],
    [-1, -2, 2, 2, WHITE],
    [2, -2, 2, 2, WHITE],
    [3, -12, 4, 2, WHITE],
    [1, -15, 1, 2, INK],
    [5, -15, 1, 2, INK],
    [4, -12, 1, 1, NOSE],
  ],
};

interface Surface {
  viewTop: number;
  beat: number;
}

/** Volvic, the cat by the tent: asleep, until the climber comes to the tent. */
export function paintVolvic(pixels: Pixels, climber: Climber, { viewTop, beat }: Surface) {
  const [x, ground] = SPOT;
  const y = ground - viewTop;
  const isAwake = isVolvicAwake(climber);
  const { shapes, details } = isAwake ? AWAKE : ASLEEP;
  pixels.figure(INK, [x, y], shapes);
  for (const [left, top, width, height, color, corner] of details) {
    pixels.rounded(color, [x + left, y + top, width, height], corner);
  }
  if (!isAwake) paintSnore(pixels, [x + 11, y - 13], beat);
}

/** A small z that rises at each beat, then starts again. */
function paintSnore({ fill }: Pixels, [x, y]: Point, beat: number) {
  const rise = beat % 3;
  const top = y - rise * 3;
  const left = x + rise;
  fill(INK, [left, top, 4, 1]);
  fill(INK, [left + 2, top + 1, 1, 1]);
  fill(INK, [left + 1, top + 2, 1, 1]);
  fill(INK, [left, top + 3, 4, 1]);
}
