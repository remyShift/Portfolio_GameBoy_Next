import { DoubleSide, Group, MathUtils } from 'three';
import type { ShopWords } from '@/portfolios/shift24/shopWords';
import type { Lettering } from '../lettering';
import { GREEN, INK, LIT_WHITE, WHITE } from '../palette';
import { createPainter, type Painter, print } from '../painter';
import { addBox, addPlane, flat, matte } from '../parts';
import { printShelves } from '../shelfPrint';
import { TILL_X } from './plan';

const LOGO = 'SHIFT24';
const TOP = 1.225;
const MONITOR_X = -0.86;
/** Where the cat sleeps, on the right of the counter. */
const CUSHION = { x: 0.72, y: 1.27, z: 0.08, height: 0.09 };

/** The counter at the end of the shop: its screen, its printer, and the cushion of Volvic. */
export function createTill(lettering: Lettering) {
  const till = new Group();
  till.position.set(TILL_X, 0, 1);
  addCounter(till);
  till.add(createBackShelves(lettering));
  const { monitor, say } = createMonitor(lettering);
  const paper = createPrinter(till, lettering);
  till.add(monitor);

  const bed = new Group();
  bed.position.set(CUSHION.x, CUSHION.y + CUSHION.height / 2, CUSHION.z);
  till.add(bed);

  return {
    till,
    /** Where Volvic lies. */
    bed,
    say,
    /** The paper comes out of the printer as the visitor comes, from 0 to 1. */
    print: (coming: number) => paper.position.setY(1.3 + MathUtils.smoothstep(coming, 0, 1) * 0.52),
  };
}

export type Till = ReturnType<typeof createTill>;

function addCounter(till: Group) {
  addBox(till, [3.4, 1.15, 1], { material: matte('#eceeea'), at: [0, 0.575, 0] });
  addBox(till, [3.6, 0.07, 1.15], { material: matte('#3a3e40', { roughness: 0.3 }), at: [0, TOP - 0.035, 0] });
  addBox(till, [3.42, 0.1, 0.02], { material: flat(GREEN), at: [0, 0.96, 0.51] });
  addBox(till, [3.42, 0.14, 0.04], { material: matte(INK), at: [0, 0.07, 0.5] });
  // Chewing gums and batteries, within reach.
  addPlane(till, [1.5, 0.56], {
    material: flat('#dfe1dd', { map: printShelves([600, 224], 2) }),
    at: [-0.75, 0.52, 0.512],
  });
  const { x, y, z, height } = CUSHION;
  addBox(till, [0.95, height, 0.62], { material: matte('#8d9a92'), at: [x, y, z] });
}

/** Behind the counter, under the name of the shop. */
function createBackShelves({ logo }: Lettering): Group {
  const shelves = new Group();
  shelves.position.z = -1;
  addPlane(shelves, [4.4, 2.3], {
    material: flat('#d3d6d2', { map: printShelves([1100, 575], 6) }),
    at: [0, 2.35, -1.05],
  });
  addBox(shelves, [4.5, 0.5, 0.5], { material: matte(LIT_WHITE), at: [0, 3.78, -1.15] });
  addBox(shelves, [4.5, 0.06, 0.52], { material: flat(GREEN), at: [0, 3.53, -1.15] });
  addBox(shelves, [4.5, 1.2, 0.5], { material: matte('#dfe1dd'), at: [0, 0.6, -1.25] });
  const name = print([1000, 200], (painter) => {
    painter.cover(LIT_WHITE);
    painter.write(LOGO, { font: logo(130), colour: GREEN, at: [500, 108] });
  });
  addPlane(shelves, [2, 0.4], { material: flat(WHITE, { map: name }), at: [0, 3.8, -0.89] });
  return shelves;
}

/** Turned to the visitor, in the language of the page. */
function createMonitor(lettering: Lettering) {
  const monitor = new Group();
  const dark = matte(INK);
  addBox(monitor, [0.09, 0.4, 0.06], { material: dark, at: [MONITOR_X, 1.42, 0.02] });
  addBox(monitor, [0.4, 0.03, 0.28], { material: dark, at: [MONITOR_X, 1.24, 0.04] });
  const panel = new Group();
  panel.position.set(MONITOR_X, 1.82, 0.05);
  panel.rotation.x = -0.12;
  addBox(panel, [0.84, 0.58, 0.05], { material: dark });
  const screen = print([640, 420], (painter) => painter.cover(LIT_WHITE));
  addPlane(panel, [0.77, 0.505], { material: flat(WHITE, { map: screen }), at: [0, 0, 0.027] });
  monitor.add(panel);

  return {
    monitor,
    say: (words: ShopWords['till']) => {
      paintScreen(createPainter(screen.image), words, lettering);
      screen.needsUpdate = true;
    },
  };
}

function paintScreen(painter: Painter, { title, steps, printing }: ShopWords['till'], { logo, screen }: Lettering) {
  const { width } = painter;
  const middle = width / 2;
  painter.cover('#f5f6f3');
  painter.rect(GREEN, [0, 0, width, 96]);
  painter.write(LOGO, { font: logo(58), colour: WHITE, at: [middle, 50] });
  painter.write(title, { font: screen(56), colour: INK, at: [middle, 176], within: 580 });
  painter.write(steps, { font: screen(38), colour: INK, at: [middle, 250], within: 580 });
  painter.write(printing, { font: screen(38), colour: GREEN, at: [middle, 346], within: 580 });
}

/** Returns the start of the ticket, which comes out of it. The whole one comes over the scene. */
function createPrinter(till: Group, { logo }: Lettering) {
  addBox(till, [0.62, 0.24, 0.52], { material: matte(INK), at: [-0.12, 1.35, 0.05] });
  addBox(till, [0.46, 0.02, 0.06], { material: flat('#050606'), at: [-0.12, 1.475, 0.12] });
  const ticket = print([200, 400], (painter) => {
    painter.cover('#fbfbf7');
    painter.write(LOGO, { font: logo(34), colour: INK, at: [100, 48] });
    for (let line = 0; line < 9; line++) {
      const y = 95 + line * 30;
      painter.rect(INK, [24, y, 60 + ((line * 37) % 50), 6]);
      painter.rect(INK, [150, y, 26, 6]);
    }
  });
  return addPlane(till, [0.36, 0.72], {
    material: flat(WHITE, { map: ticket, side: DoubleSide }),
    at: [-0.12, 1.2, 0.13],
  });
}
