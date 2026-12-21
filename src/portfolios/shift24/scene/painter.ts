import type { CanvasTexture } from 'three';
import { contextOf, printTexture } from '@/scene/canvases';

type Paint = string | CanvasGradient;
/** From the left, from the top, as wide, as high. */
export type Frame = [number, number, number, number];
type Point = [number, number];
/** Where a colour is along a gradient, from 0 to 1. */
export type ColourStop = [number, string];

interface Writing {
  font: string;
  colour: string;
  /** The middle of the words. */
  at: Point;
  /** The words are narrowed to fit in it. */
  within?: number;
}

export type Painter = ReturnType<typeof createPainter>;

/** Paints on a canvas with a few gestures, so that no drawing leaves its colours behind for the next one. */
export function createPainter(canvas: HTMLCanvasElement) {
  const context = contextOf(canvas);
  return {
    width: canvas.width,
    height: canvas.height,
    ...shapesOn(context),
    ...wordsOn(context),
    ...gradientsOn(context),
    ...layersOn(context),
  };
}

function shapesOn(context: CanvasRenderingContext2D) {
  const { width, height } = context.canvas;
  const fill = (paint: Paint, trace: (path: Path2D) => void) => {
    const path = new Path2D();
    trace(path);
    Object.assign(context, { fillStyle: paint });
    context.fill(path);
  };
  const rect = (paint: Paint, [x, y, wide, high]: Frame) => {
    Object.assign(context, { fillStyle: paint });
    context.fillRect(x, y, wide, high);
  };

  return {
    fill,
    rect,
    cover: (paint: Paint) => rect(paint, [0, 0, width, height]),
    rounded: (paint: Paint, frame: Frame, radius: number) => fill(paint, (path) => path.roundRect(...frame, radius)),
    disc: (paint: Paint, [x, y]: Point, radius: number) =>
      fill(paint, (path) => path.arc(x, y, radius, 0, Math.PI * 2)),
    ellipse: (paint: Paint, [x, y]: Point, [wide, high]: Point) =>
      fill(paint, (path) => path.ellipse(x, y, wide, high, 0, 0, Math.PI * 2)),
    stroke: (line: { colour: string; width: number }, trace: (path: Path2D) => void) => {
      const path = new Path2D();
      trace(path);
      Object.assign(context, { strokeStyle: line.colour, lineWidth: line.width, lineCap: 'round', lineJoin: 'round' });
      context.stroke(path);
    },
  };
}

function wordsOn(context: CanvasRenderingContext2D) {
  return {
    write: (text: string, { font, colour, at, within }: Writing) => {
      Object.assign(context, { font, fillStyle: colour, textAlign: 'center', textBaseline: 'middle' });
      context.fillText(text, ...at, within);
    },
    /** The outline of some words, with the light that they give off. */
    glowingWords: (text: string, { font, colour, at }: Writing, { width: lineWidth, light, spread }: Tube) => {
      context.save();
      Object.assign(context, { font, textAlign: 'center', textBaseline: 'middle', lineJoin: 'round', lineWidth });
      Object.assign(context, { strokeStyle: colour, shadowColor: light, shadowBlur: spread });
      context.strokeText(text, ...at);
      context.restore();
    },
  };
}

function gradientsOn(context: CanvasRenderingContext2D) {
  return {
    /** A colour that changes along a line. */
    along: ([from, to]: [Point, Point], stops: ColourStop[]) =>
      withStops(context.createLinearGradient(...from, ...to), stops),
    /** A colour that changes away from a point. */
    around: ([x, y]: Point, [inner, outer]: Point, stops: ColourStop[]) =>
      withStops(context.createRadialGradient(x, y, inner, x, y, outer), stops),
  };
}

function layersOn(context: CanvasRenderingContext2D) {
  return {
    /** What is painted then takes away what was there. */
    erase: (paintAway: () => void, opacity = 1) => {
      context.save();
      Object.assign(context, { globalCompositeOperation: 'destination-out', globalAlpha: opacity });
      paintAway();
      context.restore();
    },
    /** What is painted then is stretched, around a point. */
    stretched: ([x, y]: Point, [across, down]: Point, paintThere: () => void) => {
      context.save();
      context.translate(x, y);
      context.scale(across, down);
      paintThere();
      context.restore();
    },
    clear: ([x, y, wide, high]: Frame) => context.clearRect(x, y, wide, high),
    /** Lays another canvas over this one. */
    lay: (sheet: HTMLCanvasElement, opacity = 1) => {
      context.save();
      Object.assign(context, { globalAlpha: opacity });
      context.drawImage(sheet, 0, 0);
      context.restore();
    },
  };
}

/** The glass of a neon. */
interface Tube {
  width: number;
  light: string;
  spread: number;
}

function withStops(gradient: CanvasGradient, stops: ColourStop[]): CanvasGradient {
  for (const [place, colour] of stops) gradient.addColorStop(place, colour);
  return gradient;
}

/** A texture of this size in pixels, as it is painted. */
export function print([width, height]: [number, number], paint: (painter: Painter) => void): CanvasTexture {
  return printTexture({ width: Math.round(width), height: Math.round(height) }, (canvas) =>
    paint(createPainter(canvas)),
  );
}
