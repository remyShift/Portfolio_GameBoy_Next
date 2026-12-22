import { CircleGeometry, CylinderGeometry, Group, LatheGeometry, Vector2 } from 'three';
import { SIGNS } from '@/portfolios/shift24/signs';
import type { Lettering } from '../lettering';
import { DARK_RED, GREEN, PAPER } from '../palette';
import { type Painter, print } from '../painter';
import { addBox, addMesh, addPlane, dim, flat, steel } from '../parts';

/** What stands in front of the shop: ice cream, water, crates, a post that keeps the cars away, and a table. */
export function furnishSidewalk({ street, lit }: { street: Group; lit: Group }, lettering: Lettering) {
  street.add(createIceChest(), createWaterRack(), createCrates(), createPost(lettering), createTable());
  const iceCream = print([1060, 500], (painter) => {
    painter.cover('#eceae2');
    painter.rect(GREEN, [0, painter.height - 90, painter.width, 90]);
    painter.write(SIGNS.iceCream, { font: lettering.hangul(150), colour: GREEN, at: [530, 202], within: 940 });
  });
  addPlane(lit, [1.06, 0.5], { material: flat('#a9aeaa', { map: iceCream }), at: [-1.98, 0.46, 1.095] });
}

function createIceChest(): Group {
  const chest = groupAt(-1.98, 0.78);
  addBox(chest, [1.1, 0.78, 0.62], { material: dim('#e6e9e6', { light: 0.5 }), at: [0, 0.44, 0] });
  addBox(chest, [1.14, 0.05, 0.66], { material: steel(), at: [0, 0.85, 0] });
  addBox(chest, [1.04, 0.03, 0.5], { material: flat('#b9dccb'), at: [0, 0.885, 0] });
  return chest;
}

// From the ground up: the light of the shop falls on the top shelf.
const LIGHT_ON_THE_SHELVES = ['#777c7c', '#949999', '#b4b9b8'];

function createWaterRack(): Group {
  const rack = groupAt(2.02, 0.85);
  const frame = steel();
  const bottles = print([560, 200], paintBottles);
  for (const x of [-0.56, 0.56]) addBox(rack, [0.04, 1.3, 0.4], { material: frame, at: [x, 0.65, 0] });
  LIGHT_ON_THE_SHELVES.forEach((light, index) => {
    const y = 0.1 + index * 0.4;
    addBox(rack, [1.12, 0.03, 0.4], { material: frame, at: [0, y, 0] });
    addPlane(rack, [1.06, 0.34], { material: flat(light, { map: bottles }), at: [0, y + 0.19, 0.17] });
  });
  return rack;
}

function paintBottles(painter: Painter) {
  painter.cover('#23282b');
  for (let x = 6; x < painter.width - 20; x += 34) {
    const plastic = painter.along(
      [
        [x, 0],
        [x + 30, 0],
      ],
      [
        [0, '#5f7d86'],
        [0.4, '#c9dde0'],
        [1, '#4d666e'],
      ],
    );
    painter.rounded(plastic, [x, 34, 30, painter.height], 9);
    painter.rect('#e8ebe8', [x + 9, 14, 12, 22]);
    painter.rect('rgba(245,245,240,.9)', [x, 96, 30, 46]);
  }
}

function createCrates(): Group {
  const crates = groupAt(-2.75, 1.15);
  const plastic = dim('#2c5246', { light: 0.55 });
  for (let index = 0; index < 3; index++) {
    const crate = addBox(crates, [0.5, 0.2, 0.38], {
      material: plastic,
      at: [0, 0.1 + index * 0.21, index * -0.015],
    });
    crate.rotation.y = 0.06 * index;
  }
  return crates;
}

// The outline of its foot, as [distance to the axis, height].
const FOOT_OF_THE_POST: [number, number][] = [
  [0.2, 0],
  [0.19, 0.1],
  [0.09, 0.34],
  [0.06, 0.62],
  [0.075, 0.7],
  [0, 0.72],
];

/** The red post that every shop puts where it wants no car. */
function createPost({ hangul }: Lettering): Group {
  const post = groupAt(-1.08, 1.55);
  const red = dim('#d23a22', { light: 0.62 });
  const outline = FOOT_OF_THE_POST.map(([x, y]) => new Vector2(x, y));
  addMesh(post, new LatheGeometry(outline, 24), { material: red });
  const disc = addMesh(post, new CylinderGeometry(0.19, 0.19, 0.05, 32), { material: red, at: [0, 0.87, 0] });
  disc.rotation.x = Math.PI / 2;
  const words = print([256, 256], (painter) => {
    painter.cover(PAPER);
    painter.write(SIGNS.parking, { font: hangul(74), colour: DARK_RED, at: [128, 92] });
    painter.write(SIGNS.forbidden, { font: hangul(74), colour: DARK_RED, at: [128, 170] });
  });
  addMesh(post, new CircleGeometry(0.155, 32), { material: flat('#b9b7b0', { map: words }), at: [0, 0.87, 0.028] });
  return post;
}

/** Where people eat what they have just bought, in plastic, with two stools, a can and a cup left there. */
function createTable(): Group {
  const table = groupAt(1.38, 2.75);
  const plastic = dim('#dfe3df', { light: 0.42 });
  const stool = dim('#1d6b52', { light: 0.5 });
  addMesh(table, new CylinderGeometry(0.44, 0.44, 0.035, 40), { material: plastic, at: [0, 0.7, 0] });
  addMesh(table, new CylinderGeometry(0.41, 0.38, 0.06, 40, 1, true), { material: plastic, at: [0, 0.66, 0] });
  for (let index = 0; index < 4; index++) {
    const angle = (index * Math.PI) / 2 + 0.8;
    const [x, z] = [Math.cos(angle), Math.sin(angle)];
    const leg = addBox(table, [0.05, 0.7, 0.05], { material: plastic, at: [x * 0.29, 0.34, z * 0.29] });
    leg.rotation.set(z * -0.1, 0, x * 0.1);
  }
  const tin = dim('#cfd6d4', { light: 0.8, metalness: 0.6 });
  addMesh(table, new CylinderGeometry(0.04, 0.04, 0.15, 20), { material: tin, at: [0.1, 0.79, 0.05] });
  const cup = dim('#a53325', { light: 0.7 });
  addMesh(table, new CylinderGeometry(0.075, 0.055, 0.12, 24), { material: cup, at: [-0.12, 0.78, 0.02] });
  for (const [x, z] of [
    [-0.62, 0.25],
    [0.66, 0.1],
  ] as const) {
    addMesh(table, new CylinderGeometry(0.16, 0.16, 0.035, 28), { material: stool, at: [x, 0.44, z] });
    addMesh(table, new CylinderGeometry(0.14, 0.2, 0.42, 28, 1, true), { material: stool, at: [x, 0.21, z] });
  }
  return table;
}

function groupAt(x: number, z: number): Group {
  const group = new Group();
  group.position.set(x, 0, z);
  return group;
}
