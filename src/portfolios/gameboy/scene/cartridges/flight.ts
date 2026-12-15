import { type Camera, Euler, MathUtils, type Object3D, PerspectiveCamera, Quaternion, Vector3 } from 'three';
import type { Home } from './homes';

interface Placement {
  position: Vector3;
  rotation: Quaternion;
  scale: number;
}

const CARTRIDGE_WIDTH = 1.7;
// In front of the console, which is never this close to the camera.
const DEPTH = 0.6;
// Upright, its label towards the camera.
const FACING = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0));
/** Outwards from the slot, seen from it. */
const BEFORE_THE_SLOT = new Vector3(0, 0, -1.5);

// From here on, the cartridge slides into the slot. Until then it flies.
const END_OF_FLIGHT = 0.7;
const HEIGHT_OF_FLIGHT = 0.8;

interface Floating {
  home: Home;
  /** In seconds. The same for all the cartridges, which are not all at the same point of their swing. */
  time: number;
  swing: number;
}

interface View {
  camera: Camera;
  width: number;
  height: number;
  /** From the camera to what it looks at. */
  distance: number;
}

/** A cartridge that floats in the view, whatever the camera looks at, and slowly turns one way then the other. */
export function floatingIn({ camera, width, height, distance }: View, { home, time, swing }: Floating): Placement {
  if (!(camera instanceof PerspectiveCamera)) throw new Error('The cartridges are seen by a perspective camera');
  const depth = distance * DEPTH;
  const pixel = (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * depth) / height;
  // Its middle is a little lower than its origin, which leaves out the part that goes into the console.
  const y = home.y - home.width * 0.037 + Math.sin(time * 1.3 + swing * 2.1) * home.width * 0.035;
  const sway = new Euler(Math.sin(time * 0.9 + swing) * 0.14 - 0.2, Math.sin(time * 0.7 + swing * 1.7) * 0.55, 0);

  return {
    position: new Vector3((home.x - width / 2) * pixel, (height / 2 - y) * pixel, -depth)
      .applyQuaternion(camera.quaternion)
      .add(camera.position),
    rotation: camera.quaternion.clone().multiply(new Quaternion().setFromEuler(sway)).multiply(FACING),
    scale: (home.width * pixel) / CARTRIDGE_WIDTH,
  };
}

/** Puts a cartridge on its way from where it floats to the slot: 0 for the start, 1 for the end. */
export function placeOnItsWay(
  cartridge: Object3D,
  travel: number,
  { from, slot }: { from: Placement; slot: Object3D },
) {
  const flown = MathUtils.smoothstep(travel, 0, END_OF_FLIGHT);
  const slid = MathUtils.smoothstep(travel, END_OF_FLIGHT, 1);
  const before = BEFORE_THE_SLOT.clone().multiplyScalar(1 - slid);

  const lift = new Vector3(0, Math.sin(flown * Math.PI) * HEIGHT_OF_FLIGHT, 0);
  cartridge.position.copy(from.position).lerp(slot.localToWorld(before), flown).add(lift);
  cartridge.quaternion.copy(from.rotation).slerp(slot.getWorldQuaternion(new Quaternion()), flown);
  cartridge.scale.setScalar(MathUtils.lerp(from.scale, 1, flown));
}
