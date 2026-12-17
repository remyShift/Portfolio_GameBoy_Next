import type { Group } from 'three';
import type { FloorsCopy } from '@/portfolios/door-to-door/floorCopy';
import { type Floor, FLOORS } from '@/portfolios/door-to-door/looks';
import { INK } from '../drawing/marks';
import { createWordSheet } from '../paper/lettering';
import { createRefusals, type Refusals } from './refusals';
import type { Rectangle } from './sketch';
import { NAME_PLATE, NUMBER_PLATE, PLATE_FRONT } from './storey';

/** Everything that is written on the building, once the font is there. */
export interface Signs {
  /** Writes over what was there, in another language. */
  letter: (words: { floors: FloorsCopy; refusal: string }, fontFamily: string) => void;
  /** Shows what was heard at the door of a floor. */
  refuse: (floor: Floor, visit: { refusals: number; jolt: number }) => void;
  dispose: () => void;
}

export function createSigns(levelOf: ReadonlyMap<Floor, Group>): Signs {
  const plates: ReturnType<typeof createWordSheet>[] = [];
  let refusals: Refusals | null = null;

  const erase = () => {
    for (const plate of plates.splice(0)) {
      plate.removeFromParent();
      plate.geometry.dispose();
      plate.material.map?.dispose();
      plate.material.dispose();
    }
    refusals?.words.removeFromParent();
    refusals?.dispose();
    refusals = null;
  };

  return {
    letter: ({ floors, refusal }, fontFamily) => {
      erase();
      refusals = createRefusals(refusal, fontFamily);
      for (const [floor, level] of levelOf) {
        const written = [
          plateOf(floors[floor].name, { shape: NAME_PLATE, size: 62, fontFamily }),
          plateOf(String(FLOORS.indexOf(floor)), { shape: NUMBER_PLATE, size: 96, fontFamily }),
        ];
        plates.push(...written);
        level.add(...written);
      }
    },
    refuse: (floor, { refusals: count, jolt }) => {
      if (!refusals) return;
      if (count > 0) levelOf.get(floor)?.add(refusals.words);
      refusals.show(count, jolt);
    },
    dispose: erase,
  };
}

interface PlateOptions {
  shape: Rectangle;
  size: number;
  fontFamily: string;
}

function plateOf(text: string, { shape, size, fontFamily }: PlateOptions) {
  const margin = 6;
  const sheet = { width: shape.right - shape.left - margin, height: shape.top - shape.bottom - margin };
  const plate = createWordSheet({ text, size, ink: INK }, sheet, fontFamily);
  plate.position.set((shape.left + shape.right) / 2, (shape.bottom + shape.top) / 2, PLATE_FRONT + 1);
  return plate;
}
