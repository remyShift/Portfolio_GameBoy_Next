import { Group } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PROJECT_NAMES } from '@/portfolios/shift24/projectNames';
import { KOREAN_KINDS } from '@/portfolios/shift24/signs';
import type { Lettering } from '../lettering';
import { type Frame, type Painter, print } from '../painter';
import { addMesh, addPlane, matte } from '../parts';

const TRAY = '#20242e';

/** Kasten: everything in its own compartment, and its name on the paper band. */
export function createLunchTray(lettering: Lettering): Group {
  const tray = new Group();
  const food = print([1024, 1024], (painter) => {
    painter.rounded(TRAY, [0, 0, 1024, 1024], 70);
    paintRice(painter);
    paintMeat(painter);
    paintGreens(painter);
    paintRolls(painter);
    paintEgg(painter);
    paintHam(painter);
    paintBand(painter, lettering);
  });
  addMesh(tray, new RoundedBoxGeometry(1.24, 1.24, 0.2, 4, 0.07), { material: matte(TRAY) });
  addPlane(tray, [1.18, 1.18], {
    material: matte('#fff', { map: food, transparent: true, roughness: 0.4 }),
    at: [0, 0, 0.102],
  });
  return tray;
}

function paintCompartment({ rounded }: Painter, colour: string, frame: Frame) {
  rounded(colour, frame, 34);
}

/** With black sesame. */
function paintRice(painter: Painter) {
  paintCompartment(painter, '#fbf8ee', [40, 40, 560, 420]);
  for (let seed = 0; seed < 60; seed++)
    painter.fill('#3a332b', (path) =>
      path.ellipse(80 + ((seed * 83) % 480), 75 + ((seed * 137) % 350), 7, 4, seed, 0, Math.PI * 2),
    );
}

function paintMeat(painter: Painter) {
  paintCompartment(painter, '#9c3a2a', [630, 40, 354, 200]);
  for (let slice = 0; slice < 9; slice++)
    painter.rounded(
      slice % 2 ? '#c9694c' : '#e6cba6',
      [650 + (slice % 3) * 108, 58 + Math.floor(slice / 3) * 56, 92, 46],
      18,
    );
}

function paintGreens(painter: Painter) {
  paintCompartment(painter, '#2f4d38', [630, 262, 354, 198]);
  for (let leaf = 0; leaf < 16; leaf++)
    painter.stroke({ colour: leaf % 2 ? '#7f9c62' : '#5b7d4e', width: 13 }, (path) => {
      path.moveTo(655 + leaf * 20, 285);
      path.quadraticCurveTo(690 + leaf * 14, 360, 650 + leaf * 20, 438);
    });
}

function paintRolls(painter: Painter) {
  paintCompartment(painter, '#6b3a22', [40, 690, 300, 294]);
  for (let roll = 0; roll < 6; roll++) {
    const [x, y] = [62 + (roll % 2) * 132, 712 + Math.floor(roll / 2) * 86];
    painter.rounded('#dcb65c', [x, y, 118, 70], 26);
    painter.disc('#fff3b8', [x + 59, y + 35], 18);
  }
}

function paintEgg(painter: Painter) {
  paintCompartment(painter, '#fff', [362, 690, 300, 294]);
  painter.disc('#f4f0e2', [512, 838], 122);
  painter.disc('#fffdf5', [512, 838], 118);
  painter.disc('#dfa23c', [512, 838], 62);
}

function paintHam(painter: Painter) {
  paintCompartment(painter, '#8a2a1c', [684, 690, 300, 294]);
  for (let slice = 0; slice < 5; slice++)
    painter.rounded(slice % 2 ? '#8f4636' : '#a95c48', [706, 708 + slice * 52, 256, 40], 12);
}

function paintBand(painter: Painter, { hangul }: Lettering) {
  painter.rect('#d9c3a0', [0, 480, 1024, 190]);
  const name = PROJECT_NAMES.kasten.toUpperCase();
  painter.write(name, { font: hangul(150), colour: TRAY, at: [370, 582], within: 620 });
  painter.write(KOREAN_KINDS.kasten, { font: hangul(92), colour: '#7a5c38', at: [850, 582] });
}
