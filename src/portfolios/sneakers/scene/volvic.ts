import { ConeGeometry, Group, SphereGeometry, TorusGeometry } from 'three';
import { contextOf, paint, printTexture } from './canvases';
import { addMesh, disposeThing, standard } from './things/parts';

// The colours of Volvic, as the GameBoy draws him: ginger and white.
const GINGER = '#e8822a';
const STRIPE = '#b85a17';
const WHITE = '#fffaf3';
const PINK = '#f2a7a0';
const INK = '#3b2413';

/**
 * Volvic, the cat of Rémy, curled up asleep in the empty box, his tail around him. He does not move: nothing on the pile
 * moves by itself (ADR 0011). About 1.1 wide, his lowest middle at 0.
 */
export function createVolvic() {
  const group = new Group();
  const fur = standard('#fff', { map: printFur(), roughness: 0.95 });
  const white = standard(WHITE, { roughness: 0.95 });
  const body = addMesh(group, { geometry: new SphereGeometry(0.5, 40, 24), material: fur, at: [0, 0.24, 0] });
  body.scale.set(1, 0.5, 0.78);
  // Why: a ball alone reads as a pumpkin. His hip, at the back, makes it a cat curled up.
  const hip = addMesh(group, { geometry: new SphereGeometry(0.3, 28, 16), material: fur, at: [-0.28, 0.27, -0.12] });
  hip.scale.set(1, 0.78, 1.05);
  hip.rotation.y = 0.9;
  addTail(group, { fur, white });
  addHead(group, { fur, white });
  for (const [x, z] of [
    [0.16, 0.4],
    [0.3, 0.42],
  ] as const) {
    const paw = addMesh(group, { geometry: new SphereGeometry(0.075, 16, 12), material: white, at: [x, 0.05, z] });
    paw.scale.set(0.9, 0.6, 1.4);
  }
  return { group, dispose: () => disposeThing({ group }) };
}

type Coat = { fur: ReturnType<typeof standard>; white: ReturnType<typeof standard> };

/** Around the front of the body, its white tip under his chin. */
function addTail(cat: Group, { fur, white }: Coat) {
  const tail = new Group();
  tail.position.y = 0.08;
  tail.rotation.x = Math.PI / 2;
  tail.scale.set(-1.05, 1, 1);
  const sweep = Math.PI * 1.05;
  addMesh(tail, { geometry: new TorusGeometry(0.5, 0.075, 12, 40, sweep), material: fur });
  addMesh(tail, {
    geometry: new SphereGeometry(0.078, 14, 10),
    material: white,
    at: [Math.cos(sweep) * 0.5, Math.sin(sweep) * 0.5, 0],
  });
  cat.add(tail);
}

/** Tucked on his tail, at the front of the box, his eyes shut. */
function addHead(cat: Group, { fur, white }: Coat) {
  const head = new Group();
  head.position.set(0.34, 0.24, 0.3);
  head.rotation.set(0.3, 0.35, -0.15);
  head.scale.setScalar(1.18);
  cat.add(head);
  addMesh(head, { geometry: new SphereGeometry(0.24, 32, 20), material: fur }).scale.set(1, 0.86, 0.95);
  addMesh(head, { geometry: new SphereGeometry(0.11, 20, 14), material: white, at: [0, -0.07, 0.18] }).scale.set(
    1.25,
    0.8,
    0.8,
  );
  addMesh(head, { geometry: new SphereGeometry(0.026, 10, 8), material: standard(PINK), at: [0, -0.03, 0.27] });
  for (const side of [-1, 1]) {
    const ear = addMesh(head, {
      geometry: new ConeGeometry(0.09, 0.19, 4),
      material: fur,
      at: [side * 0.13, 0.2, -0.02],
    });
    ear.rotation.set(-0.2, side * 0.8, side * -0.35);
    const shut = addMesh(head, {
      geometry: new TorusGeometry(0.04, 0.009, 6, 16, Math.PI),
      material: standard(INK),
      at: [side * 0.09, 0.04, 0.205],
    });
    shut.rotation.set(0.2, 0, Math.PI);
  }
}

// Where each stripe starts around him, as a part of the turn, and how wide it is. Not evenly, as on a real coat.
const STRIPES: [number, number][] = [
  [0.02, 9],
  [0.11, 6],
  [0.18, 11],
  [0.3, 7],
  [0.39, 10],
  [0.5, 6],
  [0.58, 9],
  [0.69, 12],
  [0.8, 7],
  [0.88, 10],
];

/** Ginger, with darker stripes down his sides but not on his back, and white underneath. */
function printFur() {
  return printTexture({ width: 256, height: 128 }, (canvas) => {
    const { width, height } = canvas;
    const context = contextOf(canvas);
    paint(canvas, GINGER);
    context.strokeStyle = STRIPE;
    context.lineCap = 'round';
    for (const [start, thickness] of STRIPES) {
      const x = start * width;
      context.lineWidth = thickness;
      context.beginPath();
      context.moveTo(x, height * 0.16);
      context.quadraticCurveTo(x + 10, height * 0.34, x - 2, height * 0.56);
      context.stroke();
    }
    paint(canvas, WHITE, { x: 0, y: height * 0.72, width, height: height * 0.28 });
  });
}
