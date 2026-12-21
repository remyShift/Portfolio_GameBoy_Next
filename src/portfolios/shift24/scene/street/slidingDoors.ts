import { Group, MathUtils } from 'three';
import { GREEN } from '../palette';
import { addBox, addPlane, flat, glass, steel } from '../parts';

// The leaf on the left, then the one on the right.
const SIDES = [-1, 1];
const SHUT_AT = 0.68;
const OPENING = 1.3;
// The parts of a leaf, as [width, height, x, y].
const FRAME = [
  [0.06, 3.2, -0.65, 1.6],
  [0.06, 3.2, 0.65, 1.6],
  [1.36, 0.1, 0, 0.05],
  [1.36, 0.07, 0, 2.62],
  [1.36, 0.07, 0, 3.2],
] as const;

/** The doors of the shop, which slide apart as the visitor comes. */
export function createSlidingDoors() {
  const doors = new Group();
  const frame = steel();
  const leaves = SIDES.map((side) => {
    const leaf = new Group();
    leaf.position.z = 0.05;
    for (const [width, height, x, y] of FRAME) addBox(leaf, [width, height, 0.06], { material: frame, at: [x, y, 0] });
    addPlane(leaf, [1.25, 3.1], { material: glass(0.06), at: [0, 1.6, 0] });
    addBox(leaf, [0.03, 0.7, 0.05], { material: frame, at: [side * -0.52, 1.2, 0.06] });
    addPlane(leaf, [1.24, 0.07], { material: flat(GREEN), at: [0, 1.02, 0.035] });
    return leaf;
  });
  doors.add(...leaves);
  addBox(doors, [1.1, 0.16, 0.2], { material: flat('#1b1c1e'), at: [0, 3.08, 0.2] });
  return {
    doors,
    /** `place` goes from 0, in the street, to 1, in the shop. */
    openAt: (place: number) => {
      const opened = MathUtils.smoothstep(place, 0.12, 0.52);
      leaves.forEach((leaf, index) => leaf.position.setX((SIDES[index] ?? 1) * (SHUT_AT + opened * OPENING)));
    },
  };
}
