import { Group } from 'three';
import { INK } from '../drawing/marks';
import { createCutWord } from '../paper/lettering';

/** Over the door that was slammed. The second one is louder. */
const SHOUTS = [
  { x: -45, y: 455, z: 150, size: 150, turn: 0.12 },
  { x: 20, y: 215, z: 160, size: 220, turn: -0.07 },
];
// A shout comes a little bigger than it stays.
const BURST = 0.35;

export interface Refusals {
  words: Group;
  show: (refusals: number, jolt: number) => void;
  dispose: () => void;
}

/** What is heard behind a door each time it is slammed, written as in a comic book. */
export function createRefusals(text: string, fontFamily: string): Refusals {
  const shouts = SHOUTS.map(({ size, turn, ...place }) => {
    const word = createCutWord({ text, size, ink: INK }, fontFamily);
    word.position.set(place.x, place.y, place.z);
    word.rotation.z = turn;
    word.visible = false;
    return word;
  });

  return {
    words: new Group().add(...shouts),
    show: (refusals, jolt) => {
      for (const [index, word] of shouts.entries()) {
        const isLast = index === refusals - 1;
        word.visible = index < refusals;
        word.scale.setScalar(isLast ? 1 + jolt * BURST : 1);
      }
    },
    dispose: () => {
      for (const { geometry, material } of shouts) {
        geometry.dispose();
        material.map?.dispose();
        material.dispose();
      }
    },
  };
}
