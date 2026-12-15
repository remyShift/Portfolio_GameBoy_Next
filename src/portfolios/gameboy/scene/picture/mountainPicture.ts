import type { Climber } from '@/portfolios/gameboy/mountain/climber';
import type { MountainCopy } from '@/portfolios/gameboy/mountain/copy';
import type { MountainScreen } from '@/portfolios/gameboy/mountain/mountainScreen';
import type { ScreenState } from '@/portfolios/gameboy/screen';
import { paintRadioWaves } from './camp';
import { paintClimber } from './climberFigure';
import { pointOf } from './geography';
import { paintWater } from './landmarks';
import { paintPanel } from './panels';
import { contextOf, createPixels, LETTER, SCREEN_HEIGHT, SCREEN_WIDTH } from './pixels';
import { paintSigns, paintWaysOut } from './signs';
import { paintClouds, paintFarMountains, paintSky } from './sky';
import { paintTerrain } from './terrain';

/** Everything that the picture depends on. */
export interface MountainFrame {
  screen: MountainScreen;
  climber: Climber;
  tint: ScreenState['tint'];
  /** The height on the mountain at the top of the view. */
  viewTop: number;
  /** Counts up while flags, clouds and water move. */
  beat: number;
}

// Each pixel of the picture is a square this large, so that they stay sharp whatever the distance.
const PIXEL = 4;

/** A canvas for the screen of the console, and what draws the mountain on it. */
export function createMountainPicture(copy: MountainCopy, fontFamily: string) {
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN_WIDTH * PIXEL;
  canvas.height = SCREEN_HEIGHT * PIXEL;
  const context = contextOf(canvas);
  context.scale(PIXEL, PIXEL);
  context.imageSmoothingEnabled = false;

  const pixels = createPixels(canvas);
  const sky = paintSky();
  const terrain = paintTerrain();

  const draw = (frame: MountainFrame) => {
    const { screen, climber, viewTop, beat } = frame;
    const [x, y] = pointOf(climber);
    context.font = `${LETTER}px ${fontFamily}`;

    context.drawImage(sky, 0, 0);
    paintClouds(pixels, beat);
    paintFarMountains(pixels, viewTop);
    context.drawImage(terrain, 0, -viewTop);
    paintRadioWaves(pixels, viewTop, beat);
    paintWater(pixels, viewTop, beat);
    paintSigns(pixels, frame, copy);
    paintWaysOut(pixels, frame, copy);
    paintClimber(pixels, [x, y - viewTop], climber);
    paintPanel(pixels, screen, copy);
    if (frame.tint) tintPicture(canvas, frame.tint);
  };

  return { canvas, draw };
}

/** Takes all the colours away, then lays a single one over the picture. */
function tintPicture(canvas: HTMLCanvasElement, tint: string) {
  const context = contextOf(canvas);
  const layOver = (color: string, operation: GlobalCompositeOperation) => {
    context.globalCompositeOperation = operation;
    context.fillStyle = color;
    context.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  };
  context.save();
  layOver('#808080', 'saturation');
  layOver(tint, 'multiply');
  context.restore();
}
