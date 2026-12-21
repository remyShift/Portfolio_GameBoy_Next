import { type CanvasTexture, RepeatWrapping } from 'three';
import { type Painter, print } from '../painter';

/** Printed all around a cup or a can, the same twice: the middle of each half, from the left. */
export type Halves = [number, number];

/** Turned so that the middle of a half faces the camera. */
export function printLabel(size: [number, number], paint: (painter: Painter, halves: Halves) => void): CanvasTexture {
  const label = print(size, (painter) => paint(painter, [painter.width / 4, (painter.width * 3) / 4]));
  label.wrapS = RepeatWrapping;
  label.offset.x = -0.25;
  return label;
}
