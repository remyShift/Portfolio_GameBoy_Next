import type { Point } from '@/portfolios/door-to-door/paper/outline';
import type { Tint } from '../drawing/marks';

/** The colour of the walls, darker than the paper of the character, whose white margin has to show. */
export const SAND = '#eee3cf';

type Paint = Tint | typeof SAND;

export type Corner = [x: number, y: number, z: number];

/** A shape seen from the front, as deep as needed: a slab, a wall, a flight of stairs. Its edges are inked. */
export interface Solid {
  outline: Point[];
  /** How far in front of the wall its two faces are. */
  near: number;
  far: number;
  paint: Paint;
  /** How thick the pen is. Its edges are not drawn without it. */
  line?: number;
}

/** A single stroke of the pen. */
export interface Stroke {
  from: Corner;
  to: Corner;
  line: number;
}

/** What the pen draws in one go. Nothing in it moves apart from the rest. */
export interface Sketch {
  solids: Solid[];
  strokes?: Stroke[];
}

export const THICK = 6.5;
export const THIN = 4;

export interface Rectangle {
  left: number;
  right: number;
  bottom: number;
  top: number;
}

export function outlineOf({ left, right, bottom, top }: Rectangle): Point[] {
  return [
    { x: left, y: bottom },
    { x: right, y: bottom },
    { x: right, y: top },
    { x: left, y: top },
  ];
}

/** Slanted strokes over a rectangle, at some distance from the wall: what the saw went through is hatched. */
export function hatch({ left, right, bottom, top }: Rectangle, z: number): Stroke[] {
  const height = top - bottom;
  const count = Math.floor((right - left + height) / HATCH_GAP);
  return Array.from({ length: count }, (_, index) => left - height + (index + 1) * HATCH_GAP).flatMap((start) => {
    const [low, high] = [Math.max(start, left), Math.min(start + height, right)];
    if (high - low < THICK) return [];
    return [{ from: [low, bottom + low - start, z], to: [high, bottom + high - start, z], line: THIN }];
  });
}

const HATCH_GAP = 24;
