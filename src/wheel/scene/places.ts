import { type Camera, PerspectiveCamera, Plane, Raycaster, Vector2, Vector3 } from 'three';
import type { Place, SeenWheel } from '../hand';
import { FIELD_OF_VIEW, placeCamera, viewOf, wheelShot } from './shots';

const RADIUS = 3.22;
// Between the seats and the front of the miniatures, where a finger aims at.
const IN_FRONT = 0.4;

/** The camera, and the size in pixels of what it fills. */
interface Screen {
  camera: Camera;
  width: number;
  height: number;
}

/** The wheel as it is seen on a screen of this size while it waits to be launched. */
export function wheelAtRest({ width, height }: Omit<Screen, 'camera'>): SeenWheel {
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, width / height);
  placeCamera(camera, wheelShot(viewOf({ width, height })));
  camera.updateMatrixWorld();
  return seenWheelOn({ camera, width, height });
}

export function seenWheelOn(screen: Screen): SeenWheel {
  const center = placeOf(new Vector3(0, 0, IN_FRONT), screen);
  const top = placeOf(new Vector3(0, RADIUS, IN_FRONT), screen);
  return { center, radius: Math.hypot(top.x - center.x, top.y - center.y) };
}

/** Where a place of the screen is around the wheel, in turns and clockwise from the top. Null when it is beside it. */
export function aroundTheWheel({ x, y }: Place, { camera, width, height }: Screen): number | null {
  const raycaster = new Raycaster();
  raycaster.setFromCamera(new Vector2((2 * x) / width - 1, 1 - (2 * y) / height), camera);
  const touched = raycaster.ray.intersectPlane(new Plane(new Vector3(0, 0, 1), -IN_FRONT), new Vector3());
  if (!touched || Math.hypot(touched.x, touched.y) > RADIUS) return null;
  return Math.atan2(touched.x, touched.y) / (2 * Math.PI);
}

function placeOf(point: Vector3, { camera, width, height }: Screen): Place {
  const { x, y } = point.project(camera);
  return { x: ((x + 1) / 2) * width, y: ((1 - y) / 2) * height };
}
