import {
  BackSide,
  Color,
  type ColorRepresentation,
  DoubleSide,
  Float32BufferAttribute,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  Vector3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Soft light from every side. */
export function createLightRoom() {
  const scene = new RoomEnvironment();
  return { scene, dispose: () => scene.dispose() };
}

interface Lamp {
  at: [number, number, number];
  size: [number, number];
  intensity: number;
  color?: ColorRepresentation;
}

const LAMPS: Lamp[] = [
  { at: [-7, 4, 9], size: [2.8, 12], intensity: 12 },
  { at: [9, 2, 5], size: [1.6, 13], intensity: 8 },
  { at: [0, 12, 4], size: [15, 4.5], intensity: 9 },
  { at: [0, -10, 6], size: [16, 1.8], intensity: 1.5, color: '#fff0d8' },
];

/** A dark studio with a few soft lamps. Gold is made of what it reflects: in a bright room it looks like dull brass. */
export function createGoldStudio() {
  const walls = createWalls();
  const lamps = LAMPS.map(createLamp);
  const scene = new Scene().add(walls, ...lamps);

  return {
    scene,
    dispose: () =>
      [walls, ...lamps].forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      }),
  };
}

function createLamp({ at, size, intensity, color = '#ffffff' }: Lamp) {
  const light = new Color(color).multiplyScalar(intensity);
  const lamp = new Mesh(new PlaneGeometry(...size), new MeshBasicMaterial({ color: light, side: DoubleSide }));
  lamp.position.set(...at);
  lamp.lookAt(0, 0, 0);
  return lamp;
}

function createWalls() {
  const geometry = new SphereGeometry(40, 48, 32);
  const places = geometry.getAttribute('position');
  const [floor, ceiling] = [new Color('#1f1a13'), new Color('#e6dccb')];
  const colors = Array.from({ length: places.count }, (_, index) => {
    const { x, y, z } = new Vector3().fromBufferAttribute(places, index).normalize();
    const brightness = MathUtils.smoothstep(y * 0.75 + z * 0.45 - x * 0.15, -0.75, 1);
    return floor.clone().lerp(ceiling, brightness).toArray();
  });
  geometry.setAttribute('color', new Float32BufferAttribute(colors.flat(), 3));
  return new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, side: BackSide }));
}
