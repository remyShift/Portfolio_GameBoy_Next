import { Group, MathUtils, Mesh, PlaneGeometry } from 'three';
import type { PosterWords } from '@/portfolios/shift24/poster';
import type { Lettering } from '../lettering';
import { GREEN, INK, PAPER, WHITE } from '../palette';
import { createPainter, type Painter, print } from '../painter';
import { addBox, addPlane, flat, glass, steel } from '../parts';

// The leaf on the left, then the one on the right.
const SIDES = [-1, 1];
const SHUT_AT = 0.68;
const OPENING = 1.3;
// The parts of a leaf, as [width, height, x, y].
const FRAME = [
  [0.06, 3.2, -0.65, 1.6],
  [0.06, 3.2, 0.65, 1.6],
  [1.36, 0.1, 0, 0.05],
  [1.36, 0.07, 0, 2.62],
  [1.36, 0.07, 0, 3.2],
] as const;

// Over the handles, across both leaves: half of it goes away with each of them.
const POSTER = { width: 2.36, height: 1, y: 2.1, pixels: 400 };

/** The doors of the shop, which slide apart once the visitor has pressed them. */
export function createSlidingDoors(lettering: Lettering) {
  const doors = new Group();
  const frame = steel();
  const leaves = SIDES.map((side) => {
    const leaf = new Group();
    leaf.position.z = 0.05;
    for (const [width, height, x, y] of FRAME) addBox(leaf, [width, height, 0.06], { material: frame, at: [x, y, 0] });
    addPlane(leaf, [1.25, 3.1], { material: glass(0.06), at: [0, 1.6, 0] });
    addBox(leaf, [0.03, 0.7, 0.05], { material: frame, at: [side * -0.52, 1.2, 0.06] });
    addPlane(leaf, [1.24, 0.07], { material: flat(GREEN), at: [0, 1.02, 0.035] });
    return leaf;
  });
  const { halves, say } = createPoster(lettering);
  halves.forEach((half, index) => leaves[index]?.add(half));
  doors.add(...leaves);
  addBox(doors, [1.1, 0.16, 0.2], { material: flat('#1b1c1e'), at: [0, 3.08, 0.2] });
  return {
    doors,
    /** What the poster on them says. */
    say,
    /** From 0, shut, to 1. */
    slide: (opening: number) => {
      const opened = MathUtils.smoothstep(opening, 0, 1);
      leaves.forEach((leaf, index) => leaf.position.setX((SIDES[index] ?? 1) * (SHUT_AT + opened * OPENING)));
    },
  };
}

function createPoster(lettering: Lettering) {
  const { width, height, y, pixels } = POSTER;
  const paper = print([width * pixels, height * pixels], (painter) => painter.cover(PAPER));
  const halves = SIDES.map((side, index) => {
    const half = new Mesh(new PlaneGeometry(width / 2, height), flat(WHITE, { map: paper }));
    const { uv } = half.geometry.attributes;
    for (let corner = 0; uv && corner < uv.count; corner++) uv.setX(corner, (uv.getX(corner) + index) / 2);
    half.position.set(side * (width / 4 - SHUT_AT), y, 0.05);
    return half;
  });
  return {
    halves,
    say: (words: PosterWords) => {
      paintPoster(createPainter(paper.image), words, lettering);
      paper.needsUpdate = true;
    },
  };
}

function paintPoster(painter: Painter, { name, lines: [first, second] }: PosterWords, { sign }: Lettering) {
  const { width, height } = painter;
  const middle = width / 2;
  painter.cover(PAPER);
  painter.rect(GREEN, [0, 0, width, 24]);
  painter.rect(GREEN, [0, height - 24, width, 24]);
  painter.write(name, { font: sign(120), colour: GREEN, at: [middle, 112], within: 880 });
  painter.write(first, { font: sign(86), colour: INK, at: [middle, 226], within: 880 });
  painter.write(second, { font: sign(86), colour: INK, at: [middle, 318], within: 880 });
}
