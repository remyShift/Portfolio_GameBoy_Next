import { Color, CylinderGeometry, Group, type Material, type Texture } from 'three';
import { GREEN, INK, LIT_WHITE, WHITE } from '../palette';
import type { Lettering } from '../lettering';
import { print } from '../painter';
import { addBox, addMesh, addPlane, flat, matte, steel } from '../parts';
import { FRIDGE_WIDTH } from './plan';

const BASE = 0.32;
const HEIGHT = 3;
const OPENING = 1.86;
/** On each side of the door. */
const POST = (FRIDGE_WIDTH - OPENING) / 2;
/** The three shelves of a fridge. The one in the middle holds the product of its project. */
export const SHELVES = { low: BASE + 0.06, middle: BASE + 0.98, high: BASE + 2.24 };

/** What every fridge is made of, made once. */
export function createFridgeParts(lettering: Lettering) {
  const labels = print([900, 54], (painter) => {
    painter.cover('#e3e6e2');
    for (let x = 40; x < painter.width; x += 175) {
      painter.rect(WHITE, [x, 5, 118, 44]);
      painter.write('1+1', { font: lettering.screen(25), colour: INK, at: [x + 32, 28] });
      painter.rect(INK, [x + 64, 14, 42, 5]);
      painter.rect(INK, [x + 64, 26, 30, 5]);
    }
  });
  return {
    frame: matte(INK, { roughness: 0.4 }),
    shelf: matte('#eef0ee', { roughness: 0.3 }),
    labels: flat(WHITE, { map: labels }),
    handle: steel(),
    vent: flat('#0e1011'),
    tube: flat(WHITE),
  };
}

type FridgeParts = ReturnType<typeof createFridgeParts>;

interface FridgeMaking {
  name: string;
  /** Of its product. */
  colour: string;
  /** What is on its glass. */
  fog: Texture;
  lettering: Lettering;
}

/** A fridge with its glass door, hinged on its left. */
export function createFridge({ name, colour, fog, lettering }: FridgeMaking, parts: FridgeParts) {
  const root = new Group();
  addBody(root, parts);
  addPlane(root, [FRIDGE_WIDTH - 0.06, 0.7], {
    material: flat(WHITE, { map: printName(name, lettering) }),
    at: [0, BASE + HEIGHT + 0.4, 0.012],
  });
  const inside = `#${new Color(colour).lerp(new Color('#f3f5f2'), 0.88).getHexString()}`;
  addBox(root, [FRIDGE_WIDTH - 0.1, HEIGHT, 0.04], { material: flat(inside), at: [0, BASE + HEIGHT / 2, -1.3] });
  for (const y of Object.values(SHELVES)) {
    addBox(root, [OPENING, 0.035, 1.1], { material: parts.shelf, at: [0, y, -0.72] });
    addPlane(root, [OPENING, 0.11], { material: parts.labels, at: [0, y - 0.03, -0.165] });
  }
  const { door, glass } = createDoor(flat(WHITE, { map: fog, transparent: true, depthWrite: false }), parts);
  root.add(door);
  return { root, door, glass };
}

function addBody(root: Group, { frame, vent, tube }: FridgeParts) {
  addBox(root, [FRIDGE_WIDTH, BASE, 1.4], { material: frame, at: [0, BASE / 2, -0.7] });
  for (let slit = 0; slit < 5; slit++)
    addBox(root, [FRIDGE_WIDTH - 0.3, 0.018, 0.01], { material: vent, at: [0, 0.07 + slit * 0.045, 0.005] });
  addBox(root, [FRIDGE_WIDTH, 0.8, 1.4], { material: frame, at: [0, BASE + HEIGHT + 0.4, -0.7] });
  for (const side of [-1, 1]) {
    const middle = BASE + HEIGHT / 2;
    addBox(root, [POST, HEIGHT, 1.3], { material: frame, at: [(side * (FRIDGE_WIDTH - POST)) / 2, middle, -0.66] });
    addBox(root, [0.04, HEIGHT - 0.2, 0.04], { material: tube, at: [side * (OPENING / 2 - 0.04), middle, -0.12] });
  }
}

function printName(name: string, { sign }: Lettering): Texture {
  return print([880, 300], (painter) => {
    const { width, height } = painter;
    painter.cover(LIT_WHITE);
    painter.rect(GREEN, [0, height - 26, width, 26]);
    painter.write(name, { font: sign(112), colour: GREEN, at: [width / 2, height / 2 - 4], within: 780 });
  });
}

function createDoor(fogged: Material, { frame, handle }: FridgeParts) {
  const door = new Group();
  door.position.set(-OPENING / 2, BASE, 0.04);
  for (const x of [0.04, OPENING - 0.04])
    addBox(door, [0.08, HEIGHT, 0.07], { material: frame, at: [x, HEIGHT / 2, 0] });
  for (const y of [0.04, HEIGHT - 0.04])
    addBox(door, [OPENING, 0.08, 0.07], { material: frame, at: [OPENING / 2, y, 0] });
  addMesh(door, new CylinderGeometry(0.025, 0.025, 0.9), {
    material: handle,
    at: [OPENING - 0.13, HEIGHT / 2, 0.11],
  });
  const glass = addPlane(door, [OPENING - 0.16, HEIGHT - 0.16], {
    material: fogged,
    at: [OPENING / 2, HEIGHT / 2, 0.01],
  });
  return { door, glass };
}
