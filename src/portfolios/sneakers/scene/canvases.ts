import { CanvasTexture, SRGBColorSpace } from 'three';

/** Draws a canvas of this size, and turns it into a texture of the colours it was painted with. */
export function printTexture(
  { width, height }: { width: number; height: number },
  draw: (canvas: HTMLCanvasElement) => void,
): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  // Why: a label is mostly seen at an angle, where it blurs without this.
  texture.anisotropy = 8;
  return texture;
}

export function contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser draws nothing on a canvas');
  return context;
}

/** Fills a whole canvas, or a part of it. */
export function paint(canvas: HTMLCanvasElement, colour: string | CanvasGradient, frame = fullFrameOf(canvas)) {
  const context = contextOf(canvas);
  context.fillStyle = colour;
  context.fillRect(frame.x, frame.y, frame.width, frame.height);
}

function fullFrameOf({ width, height }: HTMLCanvasElement) {
  return { x: 0, y: 0, width, height };
}

/** Darker at the top, under the lid, and at the bottom, near the floor. */
export function shade(canvas: HTMLCanvasElement) {
  const gradient = contextOf(canvas).createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, 'rgba(0,0,0,.34)');
  gradient.addColorStop(0.28, 'rgba(0,0,0,0)');
  gradient.addColorStop(0.9, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,.16)');
  paint(canvas, gradient);
}
