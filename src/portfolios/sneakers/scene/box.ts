import {
  BoxGeometry,
  type BufferGeometry,
  Group,
  type Material,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { BOX_HEIGHT } from '../pile';
import { BOX_DEPTH, BOX_WIDTH } from './boxShape';
import { type Printed, printFront, printLidInside, printLidTop, printSide } from './prints';
import { createTissue, foldTissue } from './tissue';

const LID_HEIGHT = 0.36;
const CARDBOARD = 0.03;
const WALL_HEIGHT = BOX_HEIGHT - 0.05;
const LID = { width: BOX_WIDTH + 0.07, depth: BOX_DEPTH + 0.07, hinge: BOX_DEPTH / 2 + 0.03 };
// Why: a box that is open stands it up and a little further back than straight, to show what it holds.
const OPEN_LID = 1.95;
// Why less than the empty box: the object rises in front of it, and would hide in its shadow.
const LID_OF_A_PILE_BOX = 1.86;
const TISSUE_HEIGHT = BOX_HEIGHT - 0.24;
const BED_HEIGHT = BOX_HEIGHT - 0.42;
// Where the object is, shut in the box under its tissue paper, and how high it rises out of it.
const OBJECT_INSIDE = BOX_HEIGHT - 1.25;
const OBJECT_RISE = 1.55;
// The scale of what lies on the bed of the empty box: Volvic, about 1.75 long in his model, three quarters of the box.
const SLEEPER_SIZE = 0.95;
// Why it grows only once out: as wide as the box, it would go through its walls and its tissue paper.
const OBJECT_SHUT_IN = 0.55;
// Of the rise, where its lowest point passes the edge of the box.
const OBJECT_OUT_OF_THE_BOX = 0.84;

/** What every box is made of: the same shapes, and the inside of the cardboard. Shared, so made once. */
export function createBoxParts() {
  const rounded = (width: number, height: number, depth: number) =>
    new RoundedBoxGeometry(width, height, depth, 2, 0.014);
  const geometries = {
    bottom: rounded(BOX_WIDTH, CARDBOARD, BOX_DEPTH),
    side: rounded(CARDBOARD, WALL_HEIGHT, BOX_DEPTH),
    end: rounded(BOX_WIDTH, WALL_HEIGHT, CARDBOARD),
    lidTop: rounded(LID.width, CARDBOARD, LID.depth),
    lidSide: rounded(CARDBOARD, LID_HEIGHT, LID.depth),
    lidEnd: rounded(LID.width, LID_HEIGHT, CARDBOARD),
    sticker: new BoxGeometry(1.96, 0.98, 0.008),
    bed: new PlaneGeometry(BOX_WIDTH - 0.08, BOX_DEPTH - 0.08),
    hit: new BoxGeometry(BOX_WIDTH + 0.1, BOX_HEIGHT, BOX_DEPTH + 0.1),
  };
  const inside = new MeshStandardMaterial({ color: '#e9e2d4', roughness: 0.95 });
  const bed = new MeshStandardMaterial({ color: '#f6f1e6', roughness: 1 });
  const unseen = new MeshBasicMaterial({ visible: false });
  return {
    geometries,
    inside,
    bed,
    unseen,
    dispose: () => {
      Object.values(geometries).forEach((geometry) => geometry.dispose());
      [inside, bed, unseen].forEach((material) => material.dispose());
    },
  };
}

type BoxParts = ReturnType<typeof createBoxParts>;

/** A box of the pile, or the empty one, with its lid hinged at the back and its label on the front. */
export interface DrawnBox {
  root: Group;
  /** Puts a label on its front, in place of the one that was there. */
  label: (sticker: Texture) => void;
  dispose: () => void;
}

/** The cardboard of a box, as printed for its brand. */
function materialsOf(printed: Printed) {
  const standard = (map: Texture | null, colour = '#fff') =>
    new MeshStandardMaterial({ map, color: colour, roughness: 0.62 });
  return {
    box: standard(null, printed.look.box),
    lid: standard(null, printed.look.lid),
    front: standard(printFront(printed)),
    side: standard(printSide(printed)),
    lidTop: standard(printLidTop(printed)),
    sticker: new MeshStandardMaterial({ roughness: 0.45 }),
  };
}

type Materials = ReturnType<typeof materialsOf>;

function panelOf(geometry: BufferGeometry, materials: Material | Material[], [x, y, z]: [number, number, number]) {
  const panel = new Mesh(geometry, materials);
  panel.position.set(x, y, z);
  panel.castShadow = true;
  panel.receiveShadow = true;
  return panel;
}

/** In the order of the faces of a box in three.js: right, left, top, bottom, front, back. */
function wallsOf({ geometries, inside }: BoxParts, { box, front, side }: Materials) {
  const [halfWidth, halfDepth, middle] = [
    BOX_WIDTH / 2 - CARDBOARD / 2,
    BOX_DEPTH / 2 - CARDBOARD / 2,
    WALL_HEIGHT / 2,
  ];
  return [
    panelOf(geometries.bottom, [box, box, inside, box, box, box], [0, CARDBOARD / 2, 0]),
    panelOf(geometries.side, [side, inside, inside, box, box, box], [halfWidth, middle, 0]),
    panelOf(geometries.side, [inside, side, inside, box, box, box], [-halfWidth, middle, 0]),
    panelOf(geometries.end, [box, box, inside, box, front, inside], [0, middle, halfDepth]),
    panelOf(geometries.end, [box, box, inside, box, inside, front], [0, middle, -halfDepth]),
  ];
}

function lidOf({ geometries }: BoxParts, { lid, lidTop }: Materials, underside: Material): Group {
  const hinged = new Group();
  hinged.position.set(0, BOX_HEIGHT - LID_HEIGHT, -LID.hinge);
  const [side, end, middle] = [LID.width / 2 - CARDBOARD / 2, LID.depth / 2 - CARDBOARD / 2, LID_HEIGHT / 2];
  hinged.add(
    panelOf(geometries.lidTop, [lid, lid, lidTop, underside, lid, lid], [0, LID_HEIGHT - CARDBOARD / 2, LID.hinge]),
    panelOf(geometries.lidSide, lid, [side, middle, LID.hinge]),
    panelOf(geometries.lidSide, lid, [-side, middle, LID.hinge]),
    panelOf(geometries.lidEnd, lid, [0, middle, LID.hinge + end]),
    panelOf(geometries.lidEnd, lid, [0, middle, LID.hinge - end]),
  );
  return hinged;
}

/** How far a box of the pile is open, each part from 0 to 1. */
export interface Opened {
  lid: number;
  tissue: number;
  /** Of the object, out of the tissue paper. Past 1 as it springs up. */
  rise: number;
}

/** A box of the pile, which a finger takes out and opens. */
export interface PileBox extends DrawnBox {
  /** Unseen, as large as the box: what the pointer finds. */
  hit: Mesh;
  /** Holds the object of the project, which the finger turns. */
  holder: Group;
  open: (opened: Opened) => void;
}

/** Shut, as every box of the pile is until it is opened. */
export function createBox(printed: Printed, parts: BoxParts): PileBox {
  const materials = materialsOf(printed);
  const root = new Group();
  const lid = lidOf(parts, materials, materials.box);
  const inside = insideOf(parts);
  const hit = new Mesh(parts.geometries.hit, parts.unseen);
  hit.position.y = BOX_HEIGHT / 2;
  root.add(...wallsOf(parts, materials), lid, labelOf(parts, materials.sticker), inside.group, hit);
  return {
    root,
    hit,
    holder: inside.holder,
    open: (opened) => {
      lid.rotation.x = -opened.lid * LID_OF_A_PILE_BOX;
      inside.open(opened);
    },
    label: (texture) => relabel(materials.sticker, texture),
    dispose: () => {
      disposeOf(materials);
      inside.dispose();
    },
  };
}

/** The tissue paper, the bed under it and the object: only drawn once the lid lifts. */
function insideOf(parts: BoxParts) {
  const group = new Group();
  const tissues = ([-1, 1] as const).map((side) => ({ side, sheet: createTissue(side, TISSUE_HEIGHT) }));
  const bed = new Mesh(parts.geometries.bed, parts.bed);
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = BED_HEIGHT;
  bed.receiveShadow = true;
  const holder = new Group();
  group.add(bed, holder, ...tissues.map(({ sheet }) => sheet));
  group.visible = false;
  let folded = -1;
  const fold = (opening: number) => {
    if (opening === folded) return;
    folded = opening;
    // Why: the second sheet opens a little after the first, as a hand opens them.
    tissues.forEach(({ side, sheet }, index) =>
      foldTissue(sheet, { side, opening: index === 0 ? opening : MathUtils.clamp(opening * 1.12 - 0.06, 0, 1) }),
    );
  };
  return {
    group,
    holder,
    open: ({ lid, tissue, rise }: Opened) => {
      group.visible = lid > 0;
      if (!group.visible) return;
      fold(tissue);
      holder.visible = rise > 0.002;
      holder.position.y = OBJECT_INSIDE + rise * OBJECT_RISE;
      holder.scale.setScalar(MathUtils.lerp(OBJECT_SHUT_IN, 1, MathUtils.smoothstep(rise, OBJECT_OUT_OF_THE_BOX, 1)));
    },
    dispose: () =>
      tissues.forEach(({ sheet }) => {
        sheet.geometry.dispose();
        sheet.material.dispose();
      }),
  };
}

function relabel(sticker: MeshStandardMaterial, texture: Texture) {
  sticker.map?.dispose();
  Object.assign(sticker, { map: texture, needsUpdate: true });
}

function labelOf({ geometries, inside }: BoxParts, sticker: Material): Mesh {
  const label = new Mesh(geometries.sticker, [inside, inside, inside, inside, sticker, inside]);
  // Why: a hair in front of the cardboard, so that it stands out a little, as a label does.
  label.position.set(0, 0.545, BOX_DEPTH / 2 + 0.005);
  label.receiveShadow = true;
  return label;
}

function disposeOf(materials: Record<string, MeshStandardMaterial>) {
  for (const material of Object.values(materials)) {
    material.map?.dispose();
    material.dispose();
  }
}

/** The empty box, open, with its bed. */
export interface EmptyDrawnBox extends DrawnBox {
  /** What lies on it: Volvic, asleep, once his model is there. */
  bed: Group;
}

/** The empty box, open, its tissue paper folded back: it waits for the project of the visitor. */
export function createOpenBox(
  printed: Printed,
  parts: BoxParts,
  written: { text: string; families: string },
): EmptyDrawnBox {
  const materials = { ...materialsOf(printed), lidInside: new MeshStandardMaterial({ roughness: 0.85 }) };
  materials.lidInside.map = printLidInside(printed, written);
  const root = new Group();
  const lid = lidOf(parts, materials, materials.lidInside);
  lid.rotation.x = -OPEN_LID;
  const sides = [-1, 1] as const;
  const tissues = sides.map((side) => {
    const tissue = createTissue(side, BOX_HEIGHT - 0.24);
    foldTissue(tissue, { side, opening: 1 });
    return tissue;
  });
  const bed = new Mesh(parts.geometries.bed, parts.bed);
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = BOX_HEIGHT - 0.42;
  bed.receiveShadow = true;
  const onTheBed = new Group();
  onTheBed.position.set(-0.05, BED_HEIGHT, 0.15);
  onTheBed.scale.setScalar(SLEEPER_SIZE);
  root.add(...wallsOf(parts, materials), lid, labelOf(parts, materials.sticker), bed, ...tissues, onTheBed);
  return {
    root,
    bed: onTheBed,
    label: (texture) => relabel(materials.sticker, texture),
    dispose: () => {
      disposeOf(materials);
      tissues.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
    },
  };
}
