import { type Sketch, type Solid, type Stroke, THICK } from '../building/sketch';
import { FRONT_ROW } from '../drawing/audience';
import { ACCENT, INK, PAPER } from '../drawing/marks';
import { STANDING_MICROPHONE } from '../drawing/standingMicrophone';
import type { Decor } from './decor';
import { block } from './shapes';

const STAGE = { left: -235, right: 235, bottom: 0, top: 150 };
const MIC = { x: -32 };

const LIGHT: Solid = {
  outline: [
    { x: MIC.x - 18, y: 560 },
    { x: MIC.x + 18, y: 560 },
    { x: MIC.x + 108, y: STAGE.top },
    { x: MIC.x - 108, y: STAGE.top },
  ],
  near: -300,
  far: -302,
  paint: PAPER,
};

/** A curtain hangs in folds, held back by a cord. */
const curtain = (outer: number, inner: number): Solid => ({
  outline: [
    { x: outer, y: STAGE.top },
    { x: inner - (inner - outer) * 0.35, y: STAGE.top },
    { x: inner - (inner - outer) * 0.5, y: 300 },
    { x: inner, y: 640 },
    { x: outer, y: 640 },
  ],
  near: -230,
  far: -250,
  paint: INK,
  line: THICK,
});
const folds = (outer: number, inner: number): Stroke[] =>
  [0.25, 0.5, 0.75].map((share) => {
    const top = outer + (inner - outer) * share;
    const bottom = outer + (inner - outer) * share * 0.5;
    return { from: [top, 636, -228], to: [bottom, 300, -228], line: 3 };
  });

const SCENE: Sketch = {
  solids: [
    LIGHT,
    block(STAGE, [-110, -318], { paint: PAPER, line: THICK }),
    curtain(-250, -120),
    curtain(150, 40),
    block({ left: -235, right: 235, bottom: 126, top: 150 }, [-106, -112], { paint: ACCENT }),
    {
      outline: [
        { x: -66, y: 600 },
        { x: 2, y: 600 },
        { x: 14, y: 545 },
        { x: -78, y: 545 },
      ],
      near: -140,
      far: -180,
      paint: INK,
    },
  ],
  strokes: [...folds(-250, -120), ...folds(150, 40)],
};

/** A stage with nobody on it yet, its microphone in the light, and the public that waits. */
export const LYON_CRAFT: Decor = [
  { sketch: SCENE },
  { marks: STANDING_MICROPHONE, x: MIC.x, y: STAGE.top, z: -150 },
  { marks: FRONT_ROW, x: -14, y: -8, z: -50 },
];
