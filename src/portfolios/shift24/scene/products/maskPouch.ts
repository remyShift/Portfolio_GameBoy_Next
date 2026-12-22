import { Group, PlaneGeometry } from 'three';
import { PROJECT_NAMES } from '@/portfolios/shift24/projectNames';
import { KOREAN_KINDS } from '@/portfolios/shift24/signs';
import type { Lettering } from '../lettering';
import { type Painter, print } from '../painter';
import { addMesh, matte } from '../parts';

const PINK = '#d9a3ab';
const [WIDTH, HEIGHT] = [0.95, 1.27];
const SWELLING = 0.07;

/** Oli's Lab: a sheet mask for the face, in its shiny pouch. */
export function createMaskPouch(lettering: Lettering): Group {
  const pouch = new Group();
  const front = print([768, 1024], (painter) => {
    paintPouch(painter);
    paintMask(painter);
    paintNames(painter, lettering);
  });
  const shape = createSwollenSheet();
  addMesh(pouch, shape, { material: matte('#fff', { map: front, roughness: 0.28, metalness: 0.15 }) });
  addMesh(pouch, shape, { material: matte(PINK, { roughness: 0.3 }) }).rotation.y = Math.PI;
  return pouch;
}

/** Flat at its edges, where it is sealed. */
function createSwollenSheet(): PlaneGeometry {
  const sheet = new PlaneGeometry(WIDTH, HEIGHT, 12, 16);
  const position = sheet.getAttribute('position');
  for (let index = 0; index < position.count; index++) {
    const across = Math.cos((position.getX(index) / WIDTH) * Math.PI);
    const down = Math.cos((position.getY(index) / HEIGHT) * Math.PI);
    position.setZ(index, SWELLING * across * down);
  }
  sheet.computeVertexNormals();
  return sheet;
}

function paintPouch(painter: Painter) {
  const { width, height } = painter;
  painter.cover(
    painter.along(
      [
        [0, 0],
        [0, height],
      ],
      [
        [0, '#efd3d6'],
        [1, PINK],
      ],
    ),
  );
  for (let x = 0; x < width; x += 20) painter.rect('rgba(255,255,255,.35)', [x, 0, 9, 46]);
}

/** Two eyes, a nose and a mouth. */
function paintMask(painter: Painter) {
  painter.ellipse('#fff', [384, 590], [232, 300]);
  painter.ellipse(PINK, [292, 520], [58, 26]);
  painter.ellipse(PINK, [476, 520], [58, 26]);
  painter.ellipse(PINK, [384, 740], [70, 26]);
  painter.stroke({ colour: '#e3bcc1', width: 9 }, (path) => {
    path.moveTo(384, 560);
    path.lineTo(362, 650);
    path.lineTo(404, 650);
  });
}

function paintNames(painter: Painter, { hangul, screen }: Lettering) {
  const middle = painter.width / 2;
  const name = PROJECT_NAMES['e-commerce'].toUpperCase();
  painter.write(name, { font: hangul(128), colour: '#6d2834', at: [middle, 138], within: 690 });
  painter.write(KOREAN_KINDS['e-commerce'], { font: hangul(66), colour: '#fff', at: [middle, 236] });
  painter.write('×1', { font: screen(48), colour: '#fff', at: [middle, 956] });
}
