import { createPixels, type Pixels, type Point, SCREEN_HEIGHT, SCREEN_WIDTH } from './pixels';

const SKY = ['#7fb4dc', '#9ac6e2', '#bcdae4', '#dde7d8', '#f9e6bd', '#fbd29c'];
const BAND = 34;
const BLEND = 10;
const CLOUDS: Point[] = [
  [30, 34],
  [190, 52],
  [206, 20],
];
const CLOUD_PATH = SCREEN_WIDTH + 40;
const FAR_MOUNTAIN = '#9fbdd2';
const FAR_SNOW = '#e9f1f3';

/** The dawn, the same from every step: painted once. */
export function paintSky(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN_WIDTH;
  canvas.height = SCREEN_HEIGHT;
  const { fill } = createPixels(canvas);

  SKY.forEach((color, band) => fill(color, [0, band * BAND, SCREEN_WIDTH, BAND]));
  SKY.slice(0, -1).forEach((color, band) => {
    // One pixel out of two of each colour, where they meet.
    for (let row = 0; row < BLEND; row += 1) {
      const y = (band + 1) * BAND - BLEND / 2 + row;
      const other = row < BLEND / 2 ? (SKY[band + 1] ?? color) : color;
      for (let x = row % 2; x < SCREEN_WIDTH; x += 2) fill(other, [x, y, 1, 1]);
    }
  });
  return canvas;
}

export function paintClouds({ rounded }: Pixels, beat: number) {
  for (const [start, y] of CLOUDS) {
    const x = ((start + beat / 2) % CLOUD_PATH) - 30;
    rounded(FAR_SNOW, [x, y, 30, 6], 2);
    rounded(FAR_SNOW, [x + 7, y - 4, 14, 6], 2);
  }
}

/** Mountains far behind, which move less than the near one. */
export function paintFarMountains({ polygon }: Pixels, viewTop: number) {
  const base = 92 - viewTop * 0.12;
  const paint = (color: string, points: readonly Point[]) =>
    polygon(
      color,
      points.map(([x, y]) => [x, base + y]),
    );
  paint(FAR_MOUNTAIN, [
    [-30, 130],
    [34, 20],
    [78, 84],
    [100, 130],
  ]);
  paint(FAR_MOUNTAIN, [
    [120, 130],
    [196, 6],
    [270, 130],
  ]);
  paint(FAR_SNOW, [
    [34, 20],
    [46, 38],
    [34, 34],
    [22, 41],
  ]);
  paint(FAR_SNOW, [
    [196, 6],
    [212, 32],
    [196, 26],
    [184, 26],
  ]);
}
