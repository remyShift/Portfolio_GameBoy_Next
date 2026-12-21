import { Group, Mesh } from 'three';
import { type Moving, springAfter } from '@/scene/spring';
import { FLOORS } from '../looks';
import { STOREY, TURNING } from '../plan';
import { VOLVIC_BED } from '../volvic';
import { CAT_NECK, CURLED_CAT, SLEEPING_CAT_HEAD, WATCHING_CAT_HEAD } from './drawing/cat';
import { FIGURE_MIDDLE, GROUND } from './drawing/figure';
import type { Mark } from './drawing/marks';
import { createSheetStore } from './paper/sheetStore';

// Raised, the head turns up this much, in radians, and comes off the paws.
const RAISED = { angle: 0.42, lift: 16 };
// About half a second to raise it, slower than the character turns.
const STIFFNESS = 8;
// The head is a sheet in front of the body.
const HEAD_IN_FRONT = 6;
// Why: drawn at the size of the character, the cat would be longer than the landing he sleeps on.
const SIZE = 0.78;
const SLEEPING: Moving = { position: 0, speed: 0 };

export interface Volvic {
  figure: Group;
  /** Raises the head or lays it down, `elapsed` seconds later. */
  wake: (isAwake: boolean, elapsed: number) => void;
  isStill: () => boolean;
  dispose: () => void;
}

/** The cat of Rémy, cut out of paper and asleep on his landing, facing whoever comes up the stairs. */
export function createVolvic(): Volvic {
  const sheets = createSheetStore();
  const cut = (marks: readonly Mark[]) => {
    const { geometry, materials } = sheets.sheetOf(marks);
    return new Mesh(geometry, materials);
  };
  const [sleeping, watching] = [cut(SLEEPING_CAT_HEAD), cut(WATCHING_CAT_HEAD)];
  const neck = { x: CAT_NECK.x - FIGURE_MIDDLE, y: GROUND - CAT_NECK.y };
  for (const head of [sleeping, watching]) head.position.set(-neck.x, -neck.y, 0);
  const head = new Group().add(sleeping, watching);
  head.position.set(neck.x, neck.y, HEAD_IN_FRONT);
  const figure = new Group().add(cut(CURLED_CAT), head);
  figure.scale.set(-SIZE, SIZE, SIZE);
  figure.position.set(VOLVIC_BED.x, FLOORS.indexOf(VOLVIC_BED.floor) * STOREY + TURNING.height, VOLVIC_BED.z);
  let raised = SLEEPING;

  const show = () => {
    head.rotation.z = raised.position * RAISED.angle;
    head.position.y = neck.y + raised.position * RAISED.lift;
    watching.visible = raised.position > 1 / 2;
    sleeping.visible = !watching.visible;
  };
  show();

  return {
    figure,
    wake: (isAwake, elapsed) => {
      raised = springAfter(raised, { target: isAwake ? 1 : 0, stiffness: STIFFNESS }, elapsed);
      show();
    },
    isStill: () => raised.speed === 0 && Number.isInteger(raised.position),
    dispose: sheets.dispose,
  };
}
