import { DoubleSide, type Group, type Material, Mesh, RepeatWrapping } from 'three';
import { createChance } from '../chance';
import { CLEAR } from '../palette';
import { type Painter, print } from '../painter';
import { addPlane, flat, shine } from '../parts';

/**
 * The wet paving. What it reflects is a copy of what shines, upside down under the ground, seen through stones that let
 * some of it through: three.js would draw the whole street twice for the same picture.
 */
export function layGround(street: Group, lit: Group) {
  street.add(reflectionOf(lit));
  const fading = print([64, 256], (painter) => {
    painter.cover(
      painter.along(
        [
          [0, 0],
          [0, painter.height],
        ],
        [
          [0, '#fff'],
          [1, '#5a605d'],
        ],
      ),
    );
  });
  addPlane(street, [6.2, 3], { material: flat('#c9d6cf', { map: fading }), at: [0, -1.55, -1.2] });

  const stones = print([1024, 1024], paintStones);
  stones.wrapS = stones.wrapT = RepeatWrapping;
  stones.repeat.set(3.4, 3.2);
  const paving = addPlane(street, [16, 15], {
    material: flat('#fff', { map: stones, transparent: true }),
    at: [0, 0, 7.5],
  });
  const depth = addPlane(street, [16, 15], { material: flat('#08090c'), at: [0, -5, 7.5] });
  const pool = addPlane(street, [7, 4.6], { material: shine(print([256, 256], paintPool), 0.75), at: [0, 0.012, 2.3] });
  for (const plane of [paving, depth, pool]) plane.rotation.x = -Math.PI / 2;
}

function reflectionOf(lit: Group): Group {
  const reflection = lit.clone();
  reflection.scale.y = -1;
  reflection.position.y = -0.02;
  reflection.traverse((part) => {
    if (part instanceof Mesh) Object.assign(part, { material: seenFromBehind(part.material as Material) });
  });
  return reflection;
}

/** Why: upside down, every shape turns its back to the camera. */
function seenFromBehind(material: Material): Material {
  const copy = material.clone();
  copy.side = DoubleSide;
  return copy;
}

function paintStones(painter: Painter) {
  const { width, height } = painter;
  const chance = createChance(23);
  painter.cover('rgba(9,9,11,.95)');
  for (let y = 0; y < height; y += 64) {
    for (let x = (y / 64) % 2 ? -64 : 0; x < width; x += 128) {
      const grey = Math.round(17 + chance(0, 13));
      painter.clear([x + 3, y + 3, 122, 58]);
      painter.rect(`rgba(${grey},${grey + 1},${grey + 4},${chance(0.7, 0.9)})`, [x + 3, y + 3, 122, 58]);
    }
  }
  // Puddles, where the reflection is clearer.
  for (let puddle = 0; puddle < 7; puddle++)
    painter.erase(() =>
      painter.stretched([chance(0, width), chance(0, height)], [1.9, 0.8], () => {
        const water = painter.around(
          [0, 0],
          [20, 95],
          [
            [0, 'rgba(0,0,0,.5)'],
            [1, CLEAR],
          ],
        );
        painter.rect(water, [-100, -100, 200, 200]);
      }),
    );
}

/** The light that comes out by the door. */
function paintPool(painter: Painter) {
  painter.cover(
    painter.around(
      [128, 0],
      [10, 250],
      [
        [0, 'rgba(225,245,233,.5)'],
        [1, CLEAR],
      ],
    ),
  );
}
