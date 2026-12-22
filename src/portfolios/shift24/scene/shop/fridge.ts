import { Color, CylinderGeometry, Group, type Material, MathUtils, type Texture, Vector3 } from 'three';
import type { ProjectId } from '@/content/facts';
import type { Stages } from '@/portfolios/shift24/door';
import { GREEN, INK, LIT_WHITE, WHITE } from '../palette';
import type { Lettering } from '../lettering';
import { print } from '../painter';
import { addBox, addMesh, addPlane, flat, matte, steel } from '../parts';
import { createFoggedGlass } from './foggedGlass';
import { FRIDGE_WIDTH } from './plan';

const BASE = 0.32;
const HEIGHT = 3;
const OPENING = 1.86;
/** On each side of the door. */
const POST = (FRIDGE_WIDTH - OPENING) / 2;
/** The three shelves of a fridge. The one in the middle holds the product of its project. */
const SHELVES = { low: BASE + 0.06, middle: BASE + 0.98, high: BASE + 2.24 };
const SHELF_THICKNESS = 0.02;
// Radians. The door swings on its left, wide enough to let the product out.
const WIDE_OPEN = 1.9;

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
  /** One of them goes out. The others stay on the shelves. */
  product: Group;
  /** How it leans back on its shelf, in radians. */
  leaning: number;
  lettering: Lettering;
}

/** A fridge with its glass door, hinged on its left. */
export function createFridge({ name, colour, product, leaning, lettering }: FridgeMaking, parts: FridgeParts) {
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
  addStock(root, product, leaning);
  const home = new Vector3(0, SHELVES.middle + SHELF_THICKNESS + 0.62, -0.5);
  const sold = product.clone();
  root.add(sold);
  const fogged = createFoggedGlass(colour);
  const { door, glass } = createDoor(flat(WHITE, { map: fogged.texture, transparent: true, depthWrite: false }), parts);
  root.add(door);

  return {
    root,
    glass,
    fogged,
    /** The one that goes out. */
    product: sold,
    /** Its product goes from its shelf to where it is held, in the units of the scene. */
    open: ({ door: opened, product: out }: Stages, { at, turn }: Held) => {
      door.rotation.y = -MathUtils.smoothstep(opened, 0, 1) * WIDE_OPEN;
      const way = MathUtils.smoothstep(out, 0, 1);
      sold.position.lerpVectors(home, held.copy(at).sub(root.position), way);
      sold.rotation.set(leaning * (1 - way), turn * way, 0);
    },
  };
}

const held = new Vector3();

/** Where the product is in front of the visitor, and how far it has turned, in radians. */
interface Held {
  at: Vector3;
  turn: number;
}

/** A fridge of the shop, with the project that it sells. */
export type ShopFridge = ReturnType<typeof createFridge> & { project: ProjectId };

/** Three smaller ones on the shelf below, and three on the shelf above. */
function addStock(root: Group, product: Group, leaning: number) {
  for (const { shelf, size } of [
    { shelf: SHELVES.low, size: 0.56 },
    { shelf: SHELVES.high, size: 0.5 },
  ])
    for (const place of [-1, 0, 1]) {
      const copy = product.clone();
      copy.scale.setScalar(size);
      copy.position.set(place * 0.6, shelf + SHELF_THICKNESS + size * 0.64, -0.55);
      copy.rotation.set(leaning, place * -0.12, 0);
      root.add(copy);
    }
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
