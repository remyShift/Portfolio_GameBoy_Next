import {
  BoxGeometry,
  type BufferGeometry,
  Group,
  type Material,
  Mesh,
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
  };
  const inside = new MeshStandardMaterial({ color: '#e9e2d4', roughness: 0.95 });
  const bed = new MeshStandardMaterial({ color: '#f6f1e6', roughness: 1 });
  return {
    geometries,
    inside,
    bed,
    dispose: () => {
      Object.values(geometries).forEach((geometry) => geometry.dispose());
      inside.dispose();
      bed.dispose();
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

/** Shut, as every box of the pile is until it is opened. */
export function createBox(printed: Printed, parts: BoxParts): DrawnBox {
  const materials = materialsOf(printed);
  const root = new Group();
  const sticker = labelOf(parts, materials.sticker);
  root.add(...wallsOf(parts, materials), lidOf(parts, materials, materials.box), sticker);
  return { root, label: (texture) => relabel(materials.sticker, texture), dispose: () => disposeOf(materials) };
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

/** The empty box, open, its tissue paper folded back: it waits for the project of the visitor. */
export function createOpenBox(
  printed: Printed,
  parts: BoxParts,
  written: { text: string; families: string },
): DrawnBox {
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
  root.add(...wallsOf(parts, materials), lid, labelOf(parts, materials.sticker), bed, ...tissues);
  return {
    root,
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
