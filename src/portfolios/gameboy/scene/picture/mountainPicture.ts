import type { Climber } from '@/portfolios/gameboy/mountain/climber';
import type { MountainCopy } from '@/portfolios/gameboy/mountain/copy';
import type { MountainScreen } from '@/portfolios/gameboy/mountain/mountainScreen';
import type { ScreenState } from '@/portfolios/gameboy/screen';
import type { ProjectScreen } from '@/portfolios/gameboy/cartridges/cartridges';
import { paintRadioWaves } from './camp';
import { paintClimber } from './climberFigure';
import { INK } from './colors';
import { pointOf } from './geography';
import { paintWater } from './landmarks';
import { paintPanel } from './panels';
import { contextOf, createPixels, LETTER, SCREEN_HEIGHT, SCREEN_WIDTH } from './pixels';
import { paintProject, pictureHeightFor } from './projectPanel';
import { paintSigns, paintWaysOut } from './signs';
import { paintClouds, paintFarMountains, paintSky } from './sky';
import { paintTerrain } from './terrain';
import { paintVolvic } from './volvicFigure';

/** Everything that the picture depends on. */
export interface MountainFrame {
  /** Every word that can be written on it. */
  copy: MountainCopy;
  screen: MountainScreen;
  climber: Climber;
  /** The project of the cartridge in the slot, which hides the mountain, and its picture once loaded. */
  project: ProjectScreen | null;
  projectPicture: CanvasImageSource | undefined;
  tint: ScreenState['tint'];
  /** The height on the mountain at the top of the view. */
  viewTop: number;
  /** Counts up while flags, clouds and water move. */
  beat: number;
}

// Each pixel of the picture is a square this large, so that they stay sharp whatever the distance.
const PIXEL = 4;
const PICTURE_RATIO = 1.65;

/** A canvas for the screen of the console, and what draws the mountain on it. */
export function createMountainPicture(fontFamily: string) {
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN_WIDTH * PIXEL;
  canvas.height = SCREEN_HEIGHT * PIXEL;
  const context = contextOf(canvas);
  context.scale(PIXEL, PIXEL);
  context.imageSmoothingEnabled = false;

  const pixels = createPixels(canvas);
  const sky = paintSky();
  const terrain = paintTerrain();

  const drawMountain = (frame: MountainFrame) => {
    const { copy, screen, climber, viewTop, beat } = frame;
    const [x, y] = pointOf(climber);
    context.drawImage(sky, 0, 0);
    paintClouds(pixels, beat);
    paintFarMountains(pixels, viewTop);
    context.drawImage(terrain, 0, -viewTop);
    paintRadioWaves(pixels, viewTop, beat);
    paintVolvic(pixels, climber, { viewTop, beat });
    paintWater(pixels, viewTop, beat);
    paintSigns(pixels, frame);
    paintWaysOut(pixels, frame);
    paintClimber(pixels, [x, y - viewTop], climber);
    paintPanel(pixels, screen, copy);
  };

  const draw = (frame: MountainFrame) => {
    const { copy, project, projectPicture } = frame;
    context.font = `${LETTER}px ${fontFamily}`;
    if (project) {
      drawPictureAbove(canvas, projectPicture, pictureHeightFor(project.view));
      paintProject(pixels, project, copy);
    } else {
      drawMountain(frame);
    }
    if (frame.tint) tintPicture(canvas, frame.tint);
  };

  return { canvas, draw };
}

/** The middle of a picture as wide as the screen. Unlike the rest, it is a real picture: its pixels are its own. */
function drawPictureAbove(canvas: HTMLCanvasElement, picture: CanvasImageSource | undefined, height: number) {
  const context = contextOf(canvas);
  context.fillStyle = INK;
  context.fillRect(0, 0, SCREEN_WIDTH, height);
  if (!picture) return;
  const fullHeight = SCREEN_WIDTH / PICTURE_RATIO;
  context.save();
  context.beginPath();
  context.rect(0, 0, SCREEN_WIDTH, height);
  context.clip();
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(picture, 0, (height - fullHeight) / 2, SCREEN_WIDTH, fullHeight);
  context.restore();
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
