import { Group, type Object3D } from 'three';
import { type Character, foldOf, type Pose, stepsMadeBy } from '../character';
import { spotAt } from '../route';
import { type Costume, createCostume } from './costume';
import { FIGURE_MIDDLE, GROUND } from './drawing/figure';
import { createShadow } from './paper/shadow';
import { type Layer, LAYERS } from './wardrobe';

const GAP_BETWEEN_LAYERS = 7;

interface Pin {
  x: number;
  y: number;
  /** How far the sheet swings with each step, in radians. */
  swing: number;
}

/** Where the sheets that swing are pinned to the body. */
const NEAR_SHOULDER: Pin = { x: 120, y: 190, swing: -0.05 };
const PINS: Partial<Record<Layer, Pin>> = {
  farArm: { x: 178, y: 190, swing: 0.2 },
  object: NEAR_SHOULDER,
  nearArm: NEAR_SHOULDER,
  head: { x: 152, y: 150, swing: 0.025 },
};
const LEGS: readonly Layer[] = ['trailingLeg', 'leadingLeg'];
// The body is lower when the legs are apart.
const BOUNCE = 4;
// Edge on, the shadow of the paper is still as wide as its layers.
const THINNEST_SHADOW = 0.2;

// A door that slams makes them jump this high, and lean back this much.
const START = { height: 46, lean: 0.07 };

interface Act {
  pose: Pose;
  /** How much of the slam of a door they still have to recover from, from 1 to 0. */
  jolt: number;
  /** Their steps swing their arms, unless the visitor prefers less motion. */
  prefersLessMotion: boolean;
}

export interface Puppet extends Pick<Costume, 'letterCooler' | 'prepare' | 'dispose'> {
  figure: Group;
  /** Shows the character as they are now. */
  play: (character: Character, act: Act) => void;
}

/** The character, as sheets of paper pinned one behind the other. Its origin is under their feet. */
export function createPuppet(): Puppet {
  const costume = createCostume();
  const { layers } = costume;
  const shadow = createShadow();
  const paper = new Group();
  LAYERS.forEach((layer, index) => {
    layers[layer].position.z = (index - (LAYERS.length - 1) / 2) * GAP_BETWEEN_LAYERS;
    paper.add(layers[layer]);
  });
  const figure = new Group().add(paper, shadow);

  return {
    figure,
    play: (character, { pose, jolt, prefersLessMotion }) => {
      costume.wear(character.wears, pose);
      swing(layers, prefersLessMotion ? 0 : stepsMadeBy(character));

      const { side, angle } = foldOf(character);
      // Why: faces left in a mirror rather than from behind, where the back of the paper would show.
      const mirror = side === 'left' ? -1 : 1;
      paper.scale.x = mirror;
      paper.rotation.y = angle;
      costume.turnWords(mirror);
      shadow.scale.x = Math.max(Math.cos(angle), THINNEST_SHADOW);
      const { x, y, z } = spotAt(character.position);
      figure.position.set(x, y, z);
      const start = Math.sin(jolt * Math.PI);
      paper.position.y = start * START.height;
      paper.rotation.z = -mirror * start * START.lean;
    },
    letterCooler: costume.letterCooler,
    prepare: costume.prepare,
    dispose: () => {
      costume.dispose();
      shadow.geometry.dispose();
      shadow.material.map?.dispose();
      shadow.material.dispose();
    },
  };
}

function swing(layers: Record<Layer, Object3D>, steps: number) {
  const beat = Math.sin(steps * Math.PI);
  for (const layer of LAYERS) {
    const pin = PINS[layer] ?? { x: 0, y: 0, swing: 0 };
    const lift = LEGS.includes(layer) ? 0 : -beat * BOUNCE;
    turnAround(layers[layer], pin, { angle: pin.swing * beat, lift });
  }
}

/** Why: the sheets are cut at their place in the figure, so turning one on itself also has to move it. */
function turnAround(sheet: Object3D, pin: Pin, { angle, lift }: { angle: number; lift: number }) {
  const [x, y] = [pin.x - FIGURE_MIDDLE, GROUND - pin.y];
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  sheet.rotation.set(0, 0, angle);
  sheet.position.setX(x - x * cos + y * sin);
  sheet.position.setY(y - x * sin - y * cos + lift);
}
