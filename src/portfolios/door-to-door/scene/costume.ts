import { Mesh } from 'three';
import type { Pose } from '../character';
import { type Floor, lookOn } from '../looks';
import type { Mark } from './drawing/marks';
import { FROZEN_FOOD } from './drawing/objects';
import { createLettering } from './paper/lettering';
import { createSheetStore } from './paper/sheetStore';
import { dress, type Layer, LAYERS, showsFrozenFood } from './wardrobe';

const POSES: readonly Pose[] = ['standing', 'striding', 'passing', 'ringing'];

/** The sheets of paper the character is made of, and the look they show. */
export interface Costume {
  layers: Record<Layer, Mesh>;
  wear: (floor: Floor, pose: Pose) => void;
  /** Cuts a look in advance, so that putting it on does not wait for the scissors. */
  prepare: (floor: Floor) => void;
  /** Writes on the cooler, once the font is there. */
  letterCooler: (fontFamily: string) => void;
  /** -1 in a mirror and 1 otherwise: a word is turned back, to be read all the same. */
  turnWords: (mirror: number) => void;
  dispose: () => void;
}

export function createCostume(): Costume {
  const sheets = createSheetStore();
  const layers = createLayers();
  let word: ReturnType<typeof createLettering> | null = null;
  let worn: Floor | null = null;
  const prepare = (floor: Floor) => POSES.forEach((pose) => eachSheet(floor, pose, sheets.sheetOf));

  return {
    layers,
    prepare,
    wear: (floor, pose) => {
      if (floor !== worn) prepare(floor);
      worn = floor;

      layers.neck.visible = false;
      eachSheet(floor, pose, (marks, layer) => {
        const { geometry, materials } = sheets.sheetOf(marks);
        layers[layer].geometry = geometry;
        layers[layer].material = materials;
        layers[layer].visible = true;
      });
      if (word) word.visible = showsFrozenFood(lookOn(floor));
    },
    letterCooler: (fontFamily) => {
      word = createLettering(FROZEN_FOOD, fontFamily);
      layers.object.add(word);
    },
    turnWords: (mirror) => word?.scale.setX(mirror),
    dispose: () => {
      sheets.dispose();
      word?.removeFromParent();
      word?.geometry.dispose();
      word?.material.map?.dispose();
      word?.material.dispose();
      word = null;
    },
  };
}

function createLayers(): Record<Layer, Mesh> {
  return {
    farArm: new Mesh(),
    trailingLeg: new Mesh(),
    leadingLeg: new Mesh(),
    body: new Mesh(),
    neck: new Mesh(),
    head: new Mesh(),
    object: new Mesh(),
    nearArm: new Mesh(),
  };
}

function eachSheet(floor: Floor, pose: Pose, callback: (marks: readonly Mark[], layer: Layer) => void) {
  const pieces = dress(lookOn(floor), pose);
  for (const layer of LAYERS) {
    const marks = pieces[layer];
    if (marks) callback(marks, layer);
  }
}
