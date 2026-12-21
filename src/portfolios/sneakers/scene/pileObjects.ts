import { Group, SRGBColorSpace, TextureLoader } from 'three';
import { KICKSFOLIO_SCREENSHOT } from '@/content/facts';
import { BOX_LOOKS, EMPTY_BOX_LOOK } from '../looks';
import { PILE } from '../pile';
import { createBox, createBoxParts, createOpenBox, type EmptyDrawnBox, type PileBox } from './box';
import { createGauge } from './gauge';
import { printWall } from './prints';
import { createLights, createStudio, createWall } from './studio';
import { disposeThing, type Thing } from './things/parts';
import { createThings } from './things/things';
import type { Typefaces } from './useTypefaces';

// Why: the objects were drawn for a box a little smaller than those of the pile.
const THING_SCALE = 1.22;

/** Everything drawn on the pile but the empty box, whose logo is written in the language of the page. */
export function createPileObjects(typefaces: Typefaces, { onPicture }: { onPicture: () => void }) {
  const parts = createBoxParts();
  const boxes = PILE.map((project) =>
    createBox({ brand: project, look: BOX_LOOKS[project], mark: typefaces.marks[project] }, parts),
  );
  const walls = PILE.map((project) => createWall(printWall(typefaces.marks[project])));
  const studio = createStudio();
  const lights = createLights();
  const gauge = createGauge(typefaces.label.figure);
  const screenshot = loadScreenshot(onPicture);
  const things = createThings({ typefaces, screenshot });
  boxes.forEach((box, index) => putIn(box, things[PILE[index]!]));
  const world = new Group();
  world.add(
    studio.studio,
    lights.lights,
    gauge.root,
    ...boxes.map(({ root }) => root),
    ...walls.map(({ wall }) => wall),
  );
  return {
    world,
    parts,
    boxes,
    gauge,
    things,
    walls,
    studio,
    lights,
    dispose: () => {
      [...boxes, ...walls, studio, lights, gauge].forEach((drawn) => drawn.dispose());
      Object.values(things).forEach(disposeThing);
      screenshot.dispose();
      parts.dispose();
    },
  };
}

export type PileObjects = ReturnType<typeof createPileObjects>;

/** The object that rises from a box when it opens. */
function putIn({ holder }: PileBox, { group }: Thing) {
  group.scale.setScalar(THING_SCALE);
  holder.add(group);
}

/**
 * KicksFolio on the App Store, for the screen of its phone: the one picture of the pile (ADR 0011). Calls back once it is
 * there, for a scene that no longer draws by itself to show it.
 */
function loadScreenshot(onLoad: () => void) {
  const screenshot = new TextureLoader().load(KICKSFOLIO_SCREENSHOT, onLoad);
  screenshot.colorSpace = SRGBColorSpace;
  screenshot.anisotropy = 8;
  return screenshot;
}

/** The box of the visitor, beside the gauge, open: its logo says that it is theirs, in the language of the page. */
export function createEmptyBox({ parts, typefaces, title, address }: EmptyBoxMaking): EmptyDrawnBox {
  // Why not in the language of the browser: Turkish would dot the I of TOI.
  const mark = { text: title.toUpperCase(), families: typefaces.label.figure, weight: 400 };
  const box = createOpenBox({ brand: 'empty-box', look: EMPTY_BOX_LOOK, mark }, parts, {
    text: address,
    families: typefaces.label.text,
  });
  box.root.position.set(4.5, 0, 2.3);
  box.root.rotation.y = -0.42;
  return box;
}

interface EmptyBoxMaking {
  parts: PileObjects['parts'];
  typefaces: Typefaces;
  /** Its logo. */
  title: string;
  /** Written inside its lid. */
  address: string;
}
