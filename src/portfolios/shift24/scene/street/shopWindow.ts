import type { Group } from 'three';
import { SIGNS } from '@/portfolios/shift24/signs';
import type { Lettering } from '../lettering';
import { DARK_RED, GREEN, INK, PAPER } from '../palette';
import { type Painter, print } from '../painter';
import { addBox, addPlane, dim, flat, glass, steel } from '../parts';
import { printShelves } from '../shelfPrint';

const POSTER_PIXELS = 520;

/** On both sides of the door: real holes, through which the shelves and the fridges can be seen. */
export function buildWindows({ street, lit }: { street: Group; lit: Group }, lettering: Lettering) {
  const [frame, sill] = [steel(), dim('#8b9290', { light: 0.5 })];
  const shelves = flat('#e8ebe8', { map: printShelves([640, 420], 4) });
  for (const x of [-2.2, 2.2]) {
    addBox(street, [1.66, 0.5, 0.16], { material: sill, at: [x, 0.25, 0] });
    addBox(street, [1.66, 0.06, 0.24], { material: frame, at: [x, 0.52, 0.02] });
    addPlane(lit, [1.62, 1.24], { material: shelves, at: [x, 1.14, -0.55] });
    addBox(lit, [1.62, 0.05, 0.5], { material: flat('#f2f4f1'), at: [x, 1.78, -0.78] });
    for (const side of [-0.81, 0.81]) addBox(street, [0.06, 3.3, 0.1], { material: frame, at: [x + side, 1.65, 0.02] });
    addBox(street, [1.66, 0.07, 0.1], { material: frame, at: [x, 2.62, 0.02] });
    addPlane(street, [1.6, 2.7], { material: glass(0.07), at: [x, 1.9, 0.03] });
  }
  for (const { size, at, paint } of POSTERS) {
    const map = print([size[0] * POSTER_PIXELS, size[1] * POSTER_PIXELS], (painter) => paint(painter, lettering));
    addPlane(lit, size, { material: flat('#e6e6e2', { map }), at });
  }
}

interface Poster {
  size: [number, number];
  at: [number, number, number];
  paint: (painter: Painter, lettering: Lettering) => void;
}

const POSTERS: Poster[] = [
  { size: [0.5, 0.68], at: [-1.72, 2.05, 0.05], paint: paintOffer },
  { size: [0.42, 0.56], at: [1.78, 1.98, 0.05], paint: paintMenu },
  { size: [0.46, 0.3], at: [2.72, 0.86, 0.05], paint: paintNoSmoking },
];

/** One bought, one given, as everywhere in Seoul. */
function paintOffer(painter: Painter, { hangul }: Lettering) {
  const middle = painter.width / 2;
  painter.cover(PAPER);
  painter.write('1+1', { font: hangul(104), colour: GREEN, at: [middle, 94] });
  painter.write(SIGNS.lunchTray, { font: hangul(50), colour: INK, at: [middle, 198] });
  painter.rect(INK, [40, 250, painter.width - 80, 5]);
  painter.write(SIGNS.everyDay, { font: hangul(32), colour: INK, at: [middle, 295] });
}

function paintMenu(painter: Painter, { hangul }: Lettering) {
  const middle = painter.width / 2;
  painter.cover(INK);
  painter.write(SIGNS.ramen, { font: hangul(64), colour: PAPER, at: [middle, 88] });
  painter.write(SIGNS.gimbap, { font: hangul(46), colour: PAPER, at: [middle, 169] });
  painter.write(SIGNS.coffee, { font: hangul(46), colour: PAPER, at: [middle, 234] });
}

function paintNoSmoking(painter: Painter, { hangul }: Lettering) {
  painter.cover(PAPER);
  painter.write(SIGNS.noSmoking, {
    font: hangul(58),
    colour: DARK_RED,
    at: [painter.width / 2, painter.height / 2],
  });
}
