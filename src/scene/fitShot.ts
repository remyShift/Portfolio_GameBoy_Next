import { Euler, Matrix4, Vector3 } from 'three';

/** What the camera looks at, and where it stands around it: turned from the front, raised from the ground. */
export interface Shot {
  x: number;
  y: number;
  z: number;
  distance: number;
  azimuth: number;
  elevation: number;
}

type Angles = Pick<Shot, 'azimuth' | 'elevation'>;

/** How far the view reaches on each side of its axis, one unit away from the camera. */
export interface Reach {
  top: number;
  bottom: number;
  side: number;
}

/** The closest shot, from these angles, that has every point in view. */
export function fitShot(points: Vector3[], angles: Angles, { top, bottom, side }: Reach): Shot {
  const turned = turnOf(angles);
  const seen = points.map((point) => point.clone().applyMatrix4(turned.clone().invert()));

  const right = furthest(seen, ({ x, z }) => x + z * side);
  const left = furthest(seen, ({ x, z }) => -x + z * side);
  const above = furthest(seen, ({ y, z }) => y + z * top);
  const below = furthest(seen, ({ y, z }) => -y + z * bottom);

  const camera = Math.max((right + left) / (2 * side), (above + below) / (top + bottom));
  const nearest = furthest(seen, ({ z }) => z);
  // Why: one of the two directions has room to spare, shared equally between its sides.
  const height = (above - below - camera * (top - bottom)) / 2;
  const focus = new Vector3((right - left) / 2, height, nearest).applyMatrix4(turned);

  return { x: focus.x, y: focus.y, z: focus.z, distance: camera - nearest, ...angles };
}

/** Turns the axes of the world into those of a camera that looks from these angles. */
export function turnOf({ azimuth, elevation }: Angles): Matrix4 {
  return new Matrix4().makeRotationFromEuler(new Euler(-elevation, azimuth, 0, 'YXZ'));
}

function furthest(points: Vector3[], reachOf: (point: Vector3) => number): number {
  return Math.max(...points.map(reachOf));
}
