'use client';

import { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { MathUtils, type Object3D, PerspectiveCamera, Vector3 } from 'three';

const LID_OPEN = -0.35;

const CONSOLE_CENTER = new Vector3(0, 1.6, -0.3);
const CONSOLE_RADIUS = 3.4;
const VIEW_DIRECTION = new Vector3(-0.35, 0.5, 1).normalize();

/** The console, open, with the cartridge in its slot. */
export default function GameBoyModel({ model }: { model: Object3D }) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    nodeOf(model, 'Lid').rotation.set(LID_OPEN, 0, 0);
    const cartridge = nodeOf(model, 'Cartridge');
    cartridge.position.set(0, 0, 0);
    nodeOf(model, 'Cartridge_Slot').add(cartridge);
  }, [model]);

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const distance = distanceToFit(camera, size.width / size.height);
    camera.position.copy(CONSOLE_CENTER).addScaledVector(VIEW_DIRECTION, distance);
    camera.lookAt(CONSOLE_CENTER);
    invalidate();
  }, [camera, size, invalidate]);

  return <primitive object={model} />;
}

function nodeOf(model: Object3D, name: string): Object3D {
  const node = model.getObjectByName(name);
  if (!node) throw new Error(`The GameBoy model has no node named ${name}`);
  return node;
}

/** How far the camera stands to see the whole console, in a tall window as in a wide one. */
function distanceToFit(camera: PerspectiveCamera, aspect: number): number {
  const halfHeight = MathUtils.degToRad(camera.fov / 2);
  const halfWidth = Math.atan(Math.tan(halfHeight) * aspect);
  return CONSOLE_RADIUS / Math.sin(Math.min(halfHeight, halfWidth));
}
