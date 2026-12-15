import { INK, LAMP, RED } from './colors';
import { STOP_POINTS } from './geography';
import type { Pixels } from './pixels';

const [, GROUND] = STOP_POINTS.camp;
const MAST = 181;

export function paintCamp(pixels: Pixels) {
  pixels.oval('#e3edf2', [120, GROUND + 2], [92, 6]);
  paintTent(pixels);
  paintRadio(pixels);
}

function paintTent({ fill, polygon }: Pixels) {
  const tentAs = (color: string, half: number, height: number) =>
    polygon(color, [
      [62 - half, GROUND],
      [62, GROUND - height],
      [62 + half, GROUND],
    ]);
  tentAs(INK, 22, 27);
  tentAs('#ff8a2b', 19, 24);
  polygon('#d8641a', [
    [62, GROUND - 24],
    [81, GROUND],
    [70, GROUND],
  ]);
  tentAs('#5a2410', 6, 16);
  fill(LAMP, [61, GROUND - 8, 3, 8]);
}

function paintRadio({ fill, figure }: Pixels) {
  fill(INK, [MAST - 1, GROUND - 34, 2, 35]);
  for (const [width, height] of [
    [14, 32],
    [10, 27],
    [6, 22],
  ] as const) {
    fill(INK, [MAST - width / 2, GROUND - height, width, 2]);
  }
  figure(INK, [MAST, GROUND], [[-9, -13, 18, 13, '#5f7f99', 1]]);
  fill(LAMP, [MAST - 6, GROUND - 10, 5, 5]);
  fill(RED, [MAST + 2, GROUND - 10, 4, 2]);
}

/** The waves of the radio, one more at each beat. */
export function paintRadioWaves({ fill }: Pixels, viewTop: number, beat: number) {
  const waveCount = ((beat + 2) % 3) + 1;
  for (let wave = 0; wave < waveCount; wave += 1) {
    const top = GROUND - viewTop - 36 - wave;
    fill(RED, [MAST + 10 + wave * 5, top, 2, 6 + wave * 2]);
    fill(RED, [MAST - 12 - wave * 5, top, 2, 6 + wave * 2]);
  }
}
