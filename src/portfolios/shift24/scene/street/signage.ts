import { DoubleSide, type Group } from 'three';
import { SIGNS } from '@/portfolios/shift24/signs';
import type { Lettering } from '../lettering';
import { CLEAR, GREEN, INK, LIT_WHITE } from '../palette';
import { type Painter, print } from '../painter';
import { addBox, addPlane, flat, shine } from '../parts';

const SIGN = { width: 6.5, height: 1.02 };

/** What hangs over the door: the sign of the shop, its awning, and the signs of the neighbours upstairs. */
export function hangSigns({ street, lit }: { street: Group; lit: Group }, lettering: Lettering) {
  const sign = print([2600, 408], (painter) => paintSign(painter, lettering));
  addBox(street, [SIGN.width + 0.1, SIGN.height + 0.1, 0.36], { material: flat('#2c2e30'), at: [0, 3.95, 0.2] });
  addPlane(lit, [SIGN.width, SIGN.height], {
    material: flat('#fff', { map: sign, toneMapped: false }),
    at: [0, 3.95, 0.39],
  });
  addPlane(street, [9.5, 4], { material: shine(print([256, 256], paintHalo)), at: [0, 4.1, 0.03] });
  hangAwning(street);
  hangNeighbours({ street, lit }, lettering);
}

/** A box of light, white in its middle and green on its sides. */
function paintSign(painter: Painter, { logo, hangul }: Lettering) {
  const { width, height } = painter;
  const middle = height / 2;
  painter.cover(LIT_WHITE);
  for (const x of [0, 1900]) {
    painter.rect(GREEN, [x, 34, 700, height - 68]);
    painter.rect('#13795b', [x, 34, 700, 92]);
    painter.rect(LIT_WHITE, [x, height - 92, 700, 12]);
  }
  painter.write('SHIFT24', { font: logo(232), colour: GREEN, at: [width / 2, middle + 12], within: 1080 });
  painter.write(SIGNS.convenienceStore, { font: hangul(112), colour: LIT_WHITE, at: [480, middle - 2] });
  painter.write(SIGNS.openAllDay, { font: hangul(112), colour: LIT_WHITE, at: [2120, middle - 2] });
  for (const x of [700, 1900]) painter.rect('rgba(0,0,0,.25)', [x - 3, 0, 6, height]);
  const [dark, bright] = ['rgba(0,0,0,.16)', 'rgba(255,255,255,.06)'];
  painter.cover(
    painter.along(
      [
        [0, 0],
        [0, height],
      ],
      [
        [0, dark],
        [0.3, bright],
        [0.7, bright],
        [1, dark],
      ],
    ),
  );
}

function paintHalo(painter: Painter) {
  painter.cover(
    painter.around(
      [128, 128],
      [0, 128],
      [
        [0, 'rgba(190,235,212,.42)'],
        [1, CLEAR],
      ],
    ),
  );
}

/** Of canvas, dirty and wet. */
function hangAwning(street: Group) {
  const cloth = print([1024, 256], (painter) => {
    const { width, height } = painter;
    painter.cover(
      painter.along(
        [
          [0, 0],
          [0, height],
        ],
        [
          [0, '#0f4334'],
          [1, '#06231b'],
        ],
      ),
    );
    for (let x = 0; x < width; x += 64) {
      painter.rect('rgba(0,0,0,.28)', [x, 0, 3, height]);
      painter.rect('rgba(255,255,255,.035)', [x + 6, 0, 22, height]);
    }
  });
  const awning = addPlane(street, [6.3, 0.95], {
    material: flat('#fff', { map: cloth, side: DoubleSide }),
    at: [0, 3.16, 0.68],
  });
  awning.rotation.x = -1.12;
  const edge = print([1024, 48], (painter) => {
    for (let x = 0; x < painter.width; x += 32) painter.rounded('#0a3126', [x, -10, 31, 54], 12);
  });
  addPlane(street, [6.3, 0.16], { material: flat('#fff', { map: edge, transparent: true }), at: [0, 2.88, 1.1] });
}

/** One real light and one neon, no more: a café on the second floor, and a karaoke. */
function hangNeighbours({ street, lit }: { street: Group; lit: Group }, { hangul, sign }: Lettering) {
  const cafe = print([240, 640], (painter) => {
    painter.cover('#eceae2');
    [...SIGNS.cafe].forEach((syllable, index) =>
      painter.write(syllable, { font: hangul(118), colour: INK, at: [120, 150 + index * 150] }),
    );
    painter.write('2F', { font: sign(92), colour: INK, at: [120, 508] });
  });
  const black = flat('#1a1b1d');
  addBox(street, [0.2, 1.62, 0.66], { material: black, at: [-1.92, 6.2, 0.5] });
  addBox(street, [0.68, 1.62, 0.04], { material: black, at: [-1.92, 6.2, 0.81] });
  addPlane(lit, [0.62, 1.56], { material: flat('#cfcdc6', { map: cafe }), at: [-1.92, 6.2, 0.84] });

  const karaoke = print([900, 300], ({ glowingWords }) => {
    const light = '#ff3b2a';
    const words = { font: hangul(190), at: [450, 150] as [number, number] };
    glowingWords(SIGNS.karaoke, { ...words, colour: '#c8281f' }, { width: 13, light, spread: 50 });
    glowingWords(SIGNS.karaoke, { ...words, colour: '#ffb9a8' }, { width: 5, light, spread: 6 });
  });
  addPlane(lit, [1.5, 0.5], { material: shine(karaoke, 0.9), at: [0.94, 6.15, 0.06] });
}
