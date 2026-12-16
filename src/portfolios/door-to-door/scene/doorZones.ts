import { type Camera, Vector3 } from 'three';
import { type Floor, FLOORS } from '../looks';
import { BELL, DOOR, STOREY } from '../plan';

/** Where the door of a floor is on the screen, with its bell, in pixels. */
export interface DoorZone {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The doors that are in view. */
export type DoorZones = ReadonlyMap<Floor, DoorZone>;

const MARGIN = 20;
const LEFT = -DOOR.width / 2 - MARGIN;
const RIGHT = BELL.x + 2 * MARGIN;
const TOP = DOOR.height + MARGIN;

export function doorZonesIn(camera: Camera, { width, height }: { width: number; height: number }): DoorZones {
  camera.updateMatrixWorld();
  const pixelOf = (x: number, y: number) => {
    const seen = new Vector3(x, y, 0).project(camera);
    return { x: Math.round(((seen.x + 1) / 2) * width), y: Math.round(((1 - seen.y) / 2) * height) };
  };
  const zones = FLOORS.map((floor, number): [Floor, DoorZone] => {
    const ground = number * STOREY;
    const corners = [LEFT, RIGHT].flatMap((x) => [0, TOP].map((y) => pixelOf(x, ground + y)));
    const [left, top] = [Math.min(...corners.map(({ x }) => x)), Math.min(...corners.map(({ y }) => y))];
    const [right, bottom] = [Math.max(...corners.map(({ x }) => x)), Math.max(...corners.map(({ y }) => y))];
    return [floor, { left, top, width: right - left, height: bottom - top }];
  });
  return new Map(
    zones.filter(([, { left, top, ...size }]) => {
      const isBeside = left + size.width < 0 || left > width;
      const isAboveOrBelow = top + size.height < 0 || top > height;
      return !isBeside && !isAboveOrBelow;
    }),
  );
}
