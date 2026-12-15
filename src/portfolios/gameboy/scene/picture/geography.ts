import type { Climber } from '@/portfolios/gameboy/mountain/climber';
import type { Stop } from '@/portfolios/gameboy/mountain/trail';
import { TRAIL } from '@/portfolios/gameboy/mountain/trail';
import { type Point, SCREEN_HEIGHT, SCREEN_WIDTH } from './pixels';

/** Where each stop is drawn, from the top of the mountain. */
export const STOP_POINTS: Record<Stop, Point> = {
  summit: [120, 40],
  camp: [120, 120],
  kasten: [92, 206],
  talk: [132, 290],
  'e-commerce': [88, 374],
  kicksfolio: [134, 458],
  spash: [90, 542],
  'le-wagon': [132, 626],
  ada: [88, 710],
  'second-piscine': [134, 794],
  'first-piscine': [90, 878],
  maximo: [126, 962],
};

export const CAREER_POINTS = TRAIL.filter((stop) => stop !== 'summit' && stop !== 'camp').map(
  (stop) => [stop, STOP_POINTS[stop]] as const,
);

const MIDDLE = SCREEN_WIDTH / 2;
const FROM_CAMP_TO_ITS_SIDES = 50;
const TRAIL_BEND = 14;
const LOWEST_VIEW = 832;
/** The foot of the mountain goes below the last stop, which moves up to leave room for its text. */
export const MOUNTAIN_HEIGHT = LOWEST_VIEW + SCREEN_HEIGHT * 1.5;

export function pointOf({ along, aside }: Climber): Point {
  const before = STOP_POINTS[TRAIL[Math.floor(along)] ?? 'camp'];
  const after = STOP_POINTS[TRAIL[Math.ceil(along)] ?? 'camp'];
  const covered = along - Math.floor(along);
  const bend = Math.sin(covered * 2 * Math.PI) * TRAIL_BEND;
  return [
    before[0] + (after[0] - before[0]) * covered + bend + aside * FROM_CAMP_TO_ITS_SIDES,
    before[1] + (after[1] - before[1]) * covered,
  ];
}

/** The top of the view: the climber stays in the middle, or above the text they read. */
export function viewTopFor([, y]: Point, view: 'trail' | 'reading'): number {
  return view === 'reading' ? y - 44 : Math.min(Math.max(y - 112, 0), LOWEST_VIEW);
}

/** The crest between the side in the sun and the side in the shade. */
export function crestAt(y: number): number {
  return MIDDLE + Math.sin(y * 0.045) * 17;
}

/** How far each side of the mountain goes from the middle. */
export function slopeAt(y: number): number {
  return 10 + (y - 24) * 0.98 + Math.sin(y * 0.23) * 4;
}
