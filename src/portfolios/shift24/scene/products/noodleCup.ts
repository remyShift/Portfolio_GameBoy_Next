import { CylinderGeometry, Group } from 'three';
import { PROJECT_NAMES } from '@/portfolios/shift24/projectNames';
import { KOREAN_KINDS } from '@/portfolios/shift24/signs';
import type { Lettering } from '../lettering';
import { RED } from '../palette';
import type { Painter } from '../painter';
import { addMesh, matte } from '../parts';
import { printLabel } from './label';

const CREAM = '#f2ead9';
const DARK = '#20242e';
const NOODLE = '#e8c078';

/** KicksFolio: instant noodles, that come out of a sneaker as its laces. */
export function createNoodleCup(lettering: Lettering): Group {
  const cup = new Group();
  const label = printLabel([2048, 760], (painter, halves) => {
    const { width, height } = painter;
    painter.cover(RED);
    painter.rect(CREAM, [0, height - 112, width, 16]);
    painter.rect(DARK, [0, height - 96, width, 96]);
    for (const middle of halves) paintHalf(painter, middle, lettering);
  });
  addMesh(cup, new CylinderGeometry(0.56, 0.42, 1.02, 48, 1, true), { material: matte('#fff', { map: label }) });
  addMesh(cup, new CylinderGeometry(0.6, 0.6, 0.05, 48), { material: matte('#fff'), at: [0, 0.53, 0] });
  addMesh(cup, new CylinderGeometry(0.57, 0.57, 0.02, 48), {
    material: matte(RED, { roughness: 0.3 }),
    at: [0, 0.565, 0],
  });
  addMesh(cup, new CylinderGeometry(0.42, 0.42, 0.03, 48), { material: matte('#fff'), at: [0, -0.52, 0] });
  return cup;
}

function paintHalf(painter: Painter, middle: number, { hangul, screen }: Lettering) {
  const name = PROJECT_NAMES.kicksfolio.toUpperCase();
  painter.write(name, { font: hangul(134), colour: '#fff', at: [middle, 104], within: 720 });
  painter.stretched([middle - 220, 556], [1.42, 1.42], () => paintSneaker(painter));
  painter.write(KOREAN_KINDS.kicksfolio, { font: hangul(84), colour: CREAM, at: [middle - 210, 278] });
  painter.write('3 min', { font: screen(52), colour: '#fff', at: [middle, painter.height - 46] });
}

/** From its heel, on the ground at 0. */
function paintSneaker(painter: Painter) {
  painter.fill('#fff', (path) => {
    path.moveTo(0, 20);
    path.lineTo(10, -120);
    path.quadraticCurveTo(50, -98, 92, -132);
    path.quadraticCurveTo(150, -40, 262, -26);
    path.quadraticCurveTo(330, -12, 326, 20);
  });
  painter.fill(DARK, (path) => {
    path.moveTo(0, 20);
    path.lineTo(6, -60);
    path.quadraticCurveTo(40, -20, 90, 20);
    path.moveTo(210, 20);
    path.quadraticCurveTo(215, -34, 262, -26);
    path.quadraticCurveTo(330, -12, 326, 20);
  });
  painter.rounded('#10172e', [-8, 18, 344, 34], 16);
  painter.stroke({ colour: NOODLE, width: 11 }, (path) => {
    for (let lace = 0; lace < 5; lace++) {
      const [x, y] = [84 + lace * 24, -100 + lace * 17];
      path.moveTo(x, y);
      path.quadraticCurveTo(x - 24, y + 20, x + 14, -62 + lace * 13);
    }
    for (let noodle = 0; noodle < 4; noodle++) {
      path.moveTo(96 + noodle * 6, -112);
      path.bezierCurveTo(130 + noodle * 26, -190, 70 + noodle * 30, -210, 120 + noodle * 32, -262);
    }
  });
}
