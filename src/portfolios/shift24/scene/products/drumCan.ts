import { CylinderGeometry, Group, MeshStandardMaterial, TorusGeometry } from 'three';
import { PROJECT_NAMES } from '@/portfolios/shift24/projectNames';
import { KOREAN_KINDS } from '@/portfolios/shift24/signs';
import type { Lettering } from '../lettering';
import { GREEN } from '../palette';
import type { Painter } from '../painter';
import { addMesh, matte } from '../parts';
import { printLabel } from './label';

const CREAM = '#e9e4d8';
const DARK = '#10172e';

/** Drum'n Learn: a can dressed as a drum, with its rims, its ropes and its skin. */
export function createDrumCan(lettering: Lettering): Group {
  const can = new Group();
  const metal = new MeshStandardMaterial({ color: '#e3e8ee', metalness: 0.9, roughness: 0.25 });
  const label = printLabel([2048, 1024], (painter, halves) => {
    paintDrum(painter);
    for (const middle of halves) paintSkin(painter, middle, lettering);
  });
  addMesh(can, new CylinderGeometry(0.4, 0.4, 1.1, 48, 1, true), {
    material: matte('#fff', { map: label, metalness: 0.35, roughness: 0.32 }),
  });
  addMesh(can, new CylinderGeometry(0.33, 0.4, 0.08, 48), { material: metal, at: [0, 0.59, 0] });
  addMesh(can, new CylinderGeometry(0.4, 0.33, 0.08, 48), { material: metal, at: [0, -0.59, 0] });
  addMesh(can, new TorusGeometry(0.33, 0.018, 8, 48), { material: metal, at: [0, 0.63, 0] }).rotation.x = Math.PI / 2;
  const tab = addMesh(can, new TorusGeometry(0.07, 0.022, 8, 24), { material: metal, at: [0, 0.645, 0.06] });
  tab.rotation.x = Math.PI / 2;
  tab.scale.y = 1.4;
  return can;
}

function paintDrum(painter: Painter) {
  const { width } = painter;
  painter.cover(GREEN);
  painter.stroke({ colour: '#fff', width: 14 }, (path) => {
    for (let knot = 0; knot <= 16; knot++) path.lineTo(knot * 128, knot % 2 ? 960 : 64);
  });
  for (const y of [0, 938]) {
    painter.rect(CREAM, [0, y, width, 86]);
    for (let x = 0; x < width; x += 128) painter.disc(DARK, [x, y + 43], 20);
  }
}

function paintSkin(painter: Painter, middle: number, { hangul }: Lettering) {
  const [drum, learn] = PROJECT_NAMES['drumn-learn'].toUpperCase().split(' ');
  painter.disc(DARK, [middle, 512], 312);
  painter.write(drum ?? '', { font: hangul(150), colour: CREAM, at: [middle, 440], within: 520 });
  painter.write(learn ?? '', { font: hangul(158), colour: '#fff', at: [middle, 578], within: 520 });
  painter.write(KOREAN_KINDS['drumn-learn'], { font: hangul(74), colour: '#8fb8a6', at: [middle, 704] });
}
