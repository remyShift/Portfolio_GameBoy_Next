import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Soft light from every side. */
export function createLightRoom() {
  const scene = new RoomEnvironment();
  return { scene, dispose: () => scene.dispose() };
}
