import { type Camera, type Object3D, Vector3 } from 'three';
import type { Box, TouchZone, TouchZones } from '../gameBoy';
import { nodeOf } from './nodes';

interface Room {
  node: string;
  width: number;
  depth: number;
}

// Around each button, as much as its neighbours leave. Where one plays: at least 44 px each way on a phone 360 px wide,
// and no overlap. The console is smaller and at an angle before that, and so are they.
const ROOMS: Record<TouchZone, Room> = {
  dpad: { node: 'DPad', width: 1.48, depth: 1.48 },
  a: { node: 'Button_A', width: 0.7, depth: 0.74 },
  b: { node: 'Button_B', width: 0.7, depth: 0.74 },
  start: { node: 'Button_Start', width: 0.63, depth: 0.74 },
  select: { node: 'Button_Select', width: 0.63, depth: 0.74 },
  light: { node: 'Button_Light', width: 0.61, depth: 0.74 },
  volumeWheel: { node: 'Volume_Wheel', width: 0.66, depth: 0.74 },
};

interface View {
  camera: Camera;
  width: number;
  height: number;
  /** How high the camera looks from: the lower, the flatter the top of the console. */
  elevation: number;
}

/** Where the buttons of the console are in the view, as it is placed now. */
export function touchZonesIn(model: Object3D, view: View): TouchZones {
  model.updateMatrixWorld();
  view.camera.updateMatrixWorld();
  const boxOf = (zone: TouchZone) => boxAround(model, ROOMS[zone], view);

  return {
    dpad: boxOf('dpad'),
    a: boxOf('a'),
    b: boxOf('b'),
    start: boxOf('start'),
    select: boxOf('select'),
    light: boxOf('light'),
    volumeWheel: boxOf('volumeWheel'),
  };
}

function boxAround(model: Object3D, room: Room, { camera, width, height, elevation }: View): Box | null {
  const center = nodeOf(model, room.node).getWorldPosition(new Vector3());
  const corner = new Vector3(room.width / 2, (room.depth / 2) * Math.sin(elevation), 0).applyQuaternion(
    camera.quaternion,
  );
  const topRight = center.clone().add(corner).project(camera);
  const bottomLeft = center.clone().sub(corner).project(camera);

  const left = Math.round(((bottomLeft.x + 1) / 2) * width);
  const right = Math.round(((topRight.x + 1) / 2) * width);
  const top = Math.round(((1 - topRight.y) / 2) * height);
  const bottom = Math.round(((1 - bottomLeft.y) / 2) * height);
  const isInView = left + right > 0 && left + right < 2 * width && top + bottom > 0 && top + bottom < 2 * height;
  return isInView ? { left, top, width: right - left, height: bottom - top } : null;
}
