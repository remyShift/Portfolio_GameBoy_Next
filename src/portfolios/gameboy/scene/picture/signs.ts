import type { MountainCopy } from '@/portfolios/gameboy/mountain/copy';
import { hasReached } from '@/portfolios/gameboy/mountain/climber';
import type { Place } from '@/portfolios/gameboy/mountain/trail';
import { INK, RED, SUN, WHITE } from './colors';
import { CAREER_POINTS, STOP_POINTS } from './geography';
import type { MountainFrame } from './mountainPicture';
import { LETTER, type Pixels, type Point, SCREEN_WIDTH } from './pixels';

const CAMP_SIGNS = { tent: 62, radio: 184 } as const;

/** Flags, years and names: what tells where the climber is, and where they can go. */
export function paintSigns(pixels: Pixels, frame: MountainFrame, copy: MountainCopy) {
  const { screen, viewTop, beat } = frame;
  const signAt = (place: Place, text: string, [x, y]: Point) =>
    paintSign(pixels, text, { x, y: y - viewTop, color: screen.place === place ? RED : INK });

  const [summitX, summitY] = STOP_POINTS.summit;
  paintFlag(pixels, RED, { x: summitX, y: summitY - viewTop, height: 30, beat });
  signAt('summit', copy.years.summit, [summitX - 34, summitY - 24]);

  for (const [step, [x, y]] of CAREER_POINTS) {
    paintFlag(pixels, SUN, { x: x + 15, y: y - viewTop, height: 20, beat });
    signAt(step, copy.years[step], [x - 34, y - 12]);
  }
  if (screen.view.kind === 'reading') return;

  for (const side of ['tent', 'radio'] as const) {
    signAt(side, copy.signs[side], [CAMP_SIGNS[side], STOP_POINTS.camp[1] + 8]);
  }
  const { place } = screen;
  if (place !== 'camp' && place !== 'tent' && place !== 'radio') {
    const [x, y] = STOP_POINTS[place];
    signAt(place, copy.entries[place].title, [x, y + 8]);
  }
}

/** At the camp, where everybody starts: the ways out, and the button that opens the menu. */
export function paintWaysOut(pixels: Pixels, { screen, climber, viewTop, beat }: MountainFrame, copy: MountainCopy) {
  if (screen.place !== 'camp' || screen.view.kind !== 'trail' || !hasReached(climber, 'camp')) return;
  const [x, campY] = STOP_POINTS.camp;
  const y = campY - viewTop;

  paintSign(pixels, copy.signs.menu, { x: SCREEN_WIDTH, y: 22, color: INK });
  paintSign(pixels, `${copy.signs.trail}  `, { x, y: y + 54, color: INK });
  paintArrow(pixels, WHITE, { x: x + (copy.signs.trail.length * LETTER) / 2, y: y + 58, way: 'down' });

  const isBlinkedOut = beat % 4 === 3;
  if (isBlinkedOut) return;
  paintArrow(pixels, RED, { x: x - 24, y: y - 12, way: 'left' });
  paintArrow(pixels, RED, { x: x + 24, y: y - 12, way: 'right' });
  paintArrow(pixels, RED, { x: x, y: y - 42, way: 'up' });
}

interface SignPlace {
  /** The middle of the sign, which moves as much as needed to stay in the view. */
  x: number;
  y: number;
  color: string;
}

function paintSign({ fill, write }: Pixels, text: string, { x, y, color }: SignPlace) {
  const width = text.length * LETTER + 6;
  const left = Math.min(Math.max(x - width / 2, 3), SCREEN_WIDTH - width - 3);
  fill(color, [left, y, width, 12]);
  write(text, [left + 3, y + 2], { color: WHITE });
}

interface FlagPlace {
  x: number;
  y: number;
  height: number;
  beat: number;
}

function paintFlag({ fill, polygon }: Pixels, color: string, { x, y, height, beat }: FlagPlace) {
  fill(INK, [x, y - height, 2, height]);
  polygon(color, [
    [x + 2, y - height],
    [x + 2 + height / 2, y - height + 4 + (beat % 2)],
    [x + 2, y - height + 10],
  ]);
}

const ARROWS: Record<'up' | 'down' | 'left' | 'right', readonly Point[]> = {
  up: [
    [-5, 6],
    [5, 6],
    [0, 0],
  ],
  down: [
    [-4, 0],
    [4, 0],
    [0, 5],
  ],
  left: [
    [6, -5],
    [6, 5],
    [0, 0],
  ],
  right: [
    [-6, -5],
    [-6, 5],
    [0, 0],
  ],
};

/** The tip of the arrow, but for the one that looks down: the middle of its top. */
interface Arrow {
  x: number;
  y: number;
  way: keyof typeof ARROWS;
}

export function paintArrow({ polygon }: Pixels, color: string, { x, y, way }: Arrow) {
  polygon(
    color,
    ARROWS[way].map(([left, top]) => [x + left, y + top]),
  );
}
