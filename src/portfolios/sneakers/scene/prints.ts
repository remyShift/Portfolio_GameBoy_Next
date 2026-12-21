import type { CanvasTexture } from 'three';
import { contextOf, paint, printTexture } from '@/scene/canvases';
import type { BoxLook } from '../looks';
import { type Brand, drawMark, drawPattern, type Mark } from './brands';

/** What is printed on the cardboard of a box. */
export interface Printed {
  brand: Brand;
  look: BoxLook;
  mark: Mark;
}

/** The front and the back, under the label. */
export function printFront({ brand, look }: Printed): CanvasTexture {
  return printTexture({ width: 880, height: 580 }, (canvas) => {
    paint(canvas, look.box);
    drawPattern(canvas, brand, { ink: look.ink });
    shade(canvas);
  });
}

/** The long sides, with the logo. */
export function printSide({ brand, look, mark }: Printed): CanvasTexture {
  return printTexture({ width: 1360, height: 580 }, (canvas) => {
    const { width, height } = canvas;
    paint(canvas, look.box);
    drawPattern(canvas, brand, { ink: look.ink });
    drawMark(canvas, mark, {
      x: width * 0.05,
      y: height * 0.28,
      width: width * 0.9,
      height: height * 0.6,
      colour: look.ink,
    });
    shade(canvas);
  });
}

/** The top of the lid, the logo along the box. */
export function printLidTop({ brand, look, mark }: Printed): CanvasTexture {
  return printTexture({ width: 720, height: 1100 }, (canvas) => {
    const { width, height } = canvas;
    paint(canvas, look.lid);
    const context = contextOf(canvas);
    context.save();
    context.translate(width / 2, height / 2);
    context.rotate(-Math.PI / 2);
    context.translate(-height / 2, -width / 2);
    // Why: the pattern and the logo are drawn on their side, on a canvas as long as the lid is wide.
    const turned = { x: height * 0.1, y: width * 0.25, width: height * 0.8, height: width * 0.5, colour: look.ink };
    drawPattern(canvas, brand, { ink: look.ink, isTurned: true });
    drawMark(canvas, mark, turned);
    context.restore();
  });
}

/** What stands behind what is in the box, once it is open. */
export function printLidInside({ brand, look, mark }: Printed, written?: { text: string; families: string }) {
  return printTexture({ width: 880, height: 1360 }, (canvas) => {
    const { width, height } = canvas;
    paint(canvas, look.box);
    drawPattern(canvas, brand, { ink: look.ink });
    drawMark(canvas, mark, {
      x: width * 0.08,
      y: height * 0.07,
      width: width * 0.84,
      height: height * 0.24,
      colour: look.ink,
    });
    const context = contextOf(canvas);
    if (written) {
      context.fillStyle = look.ink;
      context.textAlign = 'center';
      context.font = `700 66px ${written.families}`;
      context.fillText(written.text, width / 2, height * 0.42);
    }
    const shadow = context.createRadialGradient(
      width / 2,
      height / 2,
      width * 0.3,
      width / 2,
      height / 2,
      height * 0.62,
    );
    shadow.addColorStop(0, 'rgba(0,0,0,0)');
    shadow.addColorStop(1, 'rgba(0,0,0,.22)');
    paint(canvas, shadow);
  });
}

/** The logo, as large as a wall, behind the pile. */
export function printWall(mark: Mark): CanvasTexture {
  return printTexture({ width: 1536, height: 480 }, (canvas) => {
    drawMark(canvas, mark, { x: 16, y: 16, width: canvas.width - 32, height: canvas.height - 32, colour: '#fff' });
  });
}

/** Darker at the top, under the lid, and at the bottom, near the floor. */
function shade(canvas: HTMLCanvasElement) {
  const gradient = contextOf(canvas).createLinearGradient(0, 0, 0, canvas.height);
  const darkness: [number, number][] = [
    [0, 0.34],
    [0.28, 0],
    [0.9, 0],
    [1, 0.16],
  ];
  for (const [height, opacity] of darkness) gradient.addColorStop(height, `rgba(0,0,0,${opacity})`);
  paint(canvas, gradient);
}
