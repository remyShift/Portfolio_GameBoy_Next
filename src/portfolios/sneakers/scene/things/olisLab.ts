import { CylinderGeometry, DoubleSide, Group, MeshPhysicalMaterial, SphereGeometry } from 'three';
import { contextOf, paint, printTexture } from '@/scene/canvases';
import { addMesh, cylinder, lathe, standard, type Thing } from './parts';

const BERRY = '#a3123f';
const CREAM = '#fffaf6';

interface Fonts {
  /** Of the brand. */
  mark: string;
  /** Narrow, for what is under it. */
  text: string;
}

/** A serum, a jar of cream and a tube on a plinth, and drops of serum that go round them. */
export function createOlisLab(fonts: Fonts): Thing {
  const group = new Group();
  const white = standard(CREAM, { roughness: 0.3 });
  const gold = standard('#f0c48a', { metalness: 0.95, roughness: 0.2 });
  addMesh(group, {
    geometry: cylinder([0.98, 1.02, 0.16], 72),
    material: standard(BERRY, { roughness: 0.35 }),
    at: [0, 0.08, 0],
  });
  addSerum(group, { white, gold, label: printLabel(fonts, '30 ml') });
  addJar(group, { white, gold, label: printLabel(fonts, '50 ml') });
  addTube(group, gold);
  const drops = [0, 1, 2].map(() =>
    addMesh(group, { geometry: new SphereGeometry(0.055, 20, 16), material: standard('#e8476a', { roughness: 0.12 }) }),
  );
  return {
    group,
    tick: (time) =>
      drops.forEach((drop, index) => {
        const height = (time * 0.4 + index / 3) % 1;
        const angle = time * 0.9 + index * 2.1;
        drop.position.set(-0.34 + Math.cos(angle) * 0.62, 0.5 + height * 1.5, 0.02 + Math.sin(angle) * 0.62);
        drop.scale.setScalar(Math.sin(height * Math.PI));
      }),
  };
}

type Finish = {
  white: ReturnType<typeof standard>;
  gold: ReturnType<typeof standard>;
  label: ReturnType<typeof printLabel>;
};

function addSerum(plinth: Group, { white, gold, label }: Finish) {
  const serum = new Group();
  serum.position.set(-0.34, 0.16, 0.02);
  plinth.add(serum);
  const outline: [number, number][] = [
    [0, 0.02],
    [0.32, 0.02],
    [0.34, 0.06],
    [0.34, 0.92],
    [0.29, 1.04],
    [0.13, 1.1],
    [0.13, 1.18],
  ];
  // Why: glass lets the light through.
  addMesh(serum, { geometry: lathe(outline), material: glassOf() }).castShadow = false;
  addMesh(serum, {
    geometry: cylinder([0.3, 0.3, 0.62]),
    material: standard('#e8476a', { roughness: 0.25 }),
    at: [0, 0.36, 0],
  });
  addMesh(serum, { geometry: cylinder([0.015, 0.015, 0.9], 8), material: white, at: [0, 0.75, 0] });
  const wrapped = new CylinderGeometry(0.345, 0.345, 0.42, 48, 1, true, -1.15, 2.3);
  addMesh(serum, { geometry: wrapped, material: standard('#fff', { map: label, side: DoubleSide }), at: [0, 0.46, 0] });
  addMesh(serum, { geometry: cylinder([0.17, 0.17, 0.2]), material: gold, at: [0, 1.24, 0] });
  const bulb: [number, number][] = [
    [0, 0.42],
    [0.07, 0.4],
    [0.1, 0.32],
    [0.115, 0.1],
    [0.115, 0],
  ];
  addMesh(serum, { geometry: lathe(bulb), material: white, at: [0, 1.34, 0] });
}

function glassOf(): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: '#ff8fa6',
    roughness: 0.08,
    transparent: true,
    opacity: 0.62,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    side: DoubleSide,
    depthWrite: false,
  });
}

function addJar(plinth: Group, { white, gold, label }: Finish) {
  const jar = new Group();
  jar.position.set(0.42, 0.16, 0.32);
  plinth.add(jar);
  addMesh(jar, { geometry: cylinder([0.36, 0.34, 0.34]), material: white, at: [0, 0.17, 0] });
  addMesh(jar, { geometry: cylinder([0.375, 0.375, 0.17]), material: gold, at: [0, 0.43, 0] });
  const wrapped = new CylinderGeometry(0.362, 0.35, 0.22, 48, 1, true, -1, 2);
  addMesh(jar, { geometry: wrapped, material: standard('#fff', { map: label }), at: [0, 0.17, 0] });
}

/** Pinched flat at its end, as a tube is. */
function addTube(plinth: Group, gold: ReturnType<typeof standard>) {
  const tube = new Group();
  tube.position.set(0.36, 0.16, -0.42);
  plinth.add(tube);
  addMesh(tube, { geometry: cylinder([0.15, 0.17, 0.2]), material: gold, at: [0, 0.1, 0] });
  const body = addMesh(tube, {
    geometry: cylinder([0.2, 0.25, 1.02]),
    material: standard('#f7a3b5', { roughness: 0.35 }),
    at: [0, 0.71, 0],
  });
  const points = body.geometry.getAttribute('position');
  for (let index = 0; index < points.count; index += 1)
    if (points.getY(index) > 0) points.setX(index, points.getX(index) * 1.35).setZ(index, points.getZ(index) * 0.08);
  body.geometry.computeVertexNormals();
}

function printLabel({ mark, text }: Fonts, content: string) {
  return printTexture({ width: 512, height: 220 }, (canvas) => {
    paint(canvas, CREAM);
    const context = contextOf(canvas);
    context.fillStyle = BERRY;
    context.textAlign = 'center';
    context.font = `400 74px ${mark}`;
    context.fillText('Oli’s Lab', canvas.width / 2, 106);
    context.font = `500 36px ${text}`;
    context.fillText(content, canvas.width / 2, 168);
  });
}
