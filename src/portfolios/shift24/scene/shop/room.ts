import { Group, RepeatWrapping } from 'three';
import { createChance } from '../chance';
import { GREEN, INK, LIT_WHITE } from '../palette';
import { type Painter, print } from '../painter';
import { addBox, addPlane, flat, matte } from '../parts';
import { printShelves } from '../shelfPrint';

// The middle of the shop, from its first shelves to its till.
const MIDDLE = 7;
const LENGTH = 26;

/** The floor, the walls and the ceiling, with the shelves that can be seen from the street. */
export function createRoom(): Group {
  const room = new Group();
  const tiles = print([256, 256], paintTile);
  tiles.wrapS = tiles.wrapT = RepeatWrapping;
  tiles.repeat.set(36, 12);
  const floor = addPlane(room, [LENGTH, 8.4], {
    material: matte('#d2d5d1', { map: tiles, roughness: 0.25 }),
    at: [MIDDLE, 0, 3.4],
  });
  floor.rotation.x = -Math.PI / 2;
  addBox(room, [LENGTH, 5, 0.1], { material: matte('#c9cdc9'), at: [MIDDLE, 2.5, -1.5] });
  addCeiling(room);
  addShelves(room);
  return room;
}

function paintTile(painter: Painter) {
  const chance = createChance(3);
  painter.cover('#dcdedb');
  painter.rect('#c3c6c2', [0, 0, 256, 3]);
  painter.rect('#c3c6c2', [0, 0, 3, 256]);
  for (let grain = 0; grain < 500; grain++)
    painter.rect(`rgba(90,95,90,${chance(0, 0.16)})`, [chance(0, 256), chance(0, 256), 2, 2]);
}

/** Long tubes, from the front of the shop to its back. */
function addCeiling(room: Group) {
  const ceiling = addPlane(room, [LENGTH, 9], { material: matte('#aeb3af'), at: [MIDDLE, 4.9, 3] });
  ceiling.rotation.x = Math.PI / 2;
  const [light, holder] = [flat('#fff'), matte('#cfd2ce')];
  for (let tube = -2; tube < 14; tube++) {
    addBox(room, [0.1, 0.05, 6.4], { material: light, at: [tube * 1.1, 4.84, 3.6] });
    addBox(room, [0.26, 0.03, 6.6], { material: holder, at: [tube * 1.1, 4.88, 3.6] });
  }
}

/** On the left of the fridges: from the street, they are what the shop sells. */
function addShelves(room: Group) {
  addPlane(room, [3.4, 2.5], {
    material: flat('#d9dcd8', { map: printShelves([900, 660], 6) }),
    at: [-2.95, 1.6, -0.6],
  });
  addBox(room, [3.4, 0.5, 0.9], { material: matte(LIT_WHITE), at: [-2.95, 3.12, -1] });
  addBox(room, [3.4, 0.07, 0.92], { material: flat(GREEN), at: [-2.95, 2.88, -1] });
  addBox(room, [3.4, 0.34, 0.9], { material: matte(INK), at: [-2.95, 0.17, -1] });
}
