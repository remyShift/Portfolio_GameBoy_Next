import { paintCamp } from './camp';
import { RED } from './colors';
import { CAREER_POINTS, crestAt, MOUNTAIN_HEIGHT, pointOf, slopeAt, STOP_POINTS } from './geography';
import { paintLandmarks } from './landmarks';
import { createPixels, noiseAt, type Pixels, SCREEN_WIDTH } from './pixels';

interface Ground {
  sunny: string;
  shaded: string;
  crest: string;
  sunnyRock: string;
  shadedRock: string;
}

const SNOW: Ground = {
  sunny: '#fffaf0',
  shaded: '#7ba6cb',
  crest: '#a9cbe2',
  sunnyRock: '#d3c4b1',
  shadedRock: '#5c89b0',
};
const ROCK: Ground = {
  sunny: '#e2cfa9',
  shaded: '#9a8f86',
  crest: '#bba98d',
  sunnyRock: '#b79f78',
  shadedRock: '#7b7069',
};
const MEADOW: Ground = {
  sunny: '#a9d07a',
  shaded: '#5d9a5e',
  crest: '#7fb56a',
  sunnyRock: '#86b35c',
  shadedRock: '#457a4b',
};
const ROCK_TOP = 583;
const MEADOW_TOP = 753;
const MOUNTAIN_TOP = 26;
const PIXELS_BETWEEN_ROCKS = 8;

/** Everything on the mountain that never moves, painted once and slid under the view. */
export function paintTerrain(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN_WIDTH;
  canvas.height = MOUNTAIN_HEIGHT;
  const pixels = createPixels(canvas);

  for (let y = MOUNTAIN_TOP; y < MOUNTAIN_HEIGHT; y += 1) paintRow(pixels, y);
  paintEdge(pixels, ROCK_TOP, ROCK);
  paintEdge(pixels, MEADOW_TOP, MEADOW);
  for (let y = 60; y < MOUNTAIN_HEIGHT; y += PIXELS_BETWEEN_ROCKS) paintRockOrTree(pixels, y);
  paintTrail(pixels);
  paintLandmarks(pixels);
  paintCamp(pixels);
  return canvas;
}

function groundAt(y: number): Ground {
  if (y < ROCK_TOP) return SNOW;
  return y < MEADOW_TOP ? ROCK : MEADOW;
}

function paintRow({ fill }: Pixels, y: number) {
  const ground = groundAt(y);
  const roughness = noiseAt(Math.floor(y / 5)) * 6;
  const left = Math.max(0, SCREEN_WIDTH / 2 - slopeAt(y) - roughness);
  const right = Math.min(SCREEN_WIDTH, SCREEN_WIDTH / 2 + slopeAt(y + 40) + roughness);
  const crest = crestAt(y) + (noiseAt(Math.floor(y / 4) + 9) - 0.5) * 9;

  fill(ground.sunny, [left, y, crest - left, 1]);
  fill(ground.shaded, [crest, y, right - crest, 1]);
  fill(ground.crest, [crest, y, 5 + noiseAt(Math.floor(y / 3)) * 12, 1]);
  if (left > 0) fill('#f3d3ad', [left, y, 2, 1]);
}

/** One ground climbs unevenly over the one above. */
function paintEdge({ fill }: Pixels, top: number, ground: Ground) {
  for (let x = 0; x < SCREEN_WIDTH; x += 4) {
    const climb = Math.sin(x * 0.08 + top) * 6 + Math.sin(x * 0.21) * 4 + noiseAt(x + top) * 7 + 9;
    for (let y = top - 2; y > top - climb; y -= 2) fill(x < crestAt(y) ? ground.sunny : ground.shaded, [x, y, 4, 2]);
  }
}

function paintRockOrTree(pixels: Pixels, row: number) {
  const seed = row / PIXELS_BETWEEN_ROCKS;
  const y = row + noiseAt(seed) * 6;
  const x = SCREEN_WIDTH / 2 + (noiseAt(seed + 20) - 0.5) * 2 * Math.min(112, slopeAt(y) - 20);
  if (isOnTheWay(x, y)) return;

  const ground = groundAt(y);
  if (ground === MEADOW && noiseAt(seed + 77) > 0.35) paintTree(pixels, x, y);
  else
    paintRock(pixels, x < crestAt(y) ? ground.sunnyRock : ground.shadedRock, {
      x,
      y,
      width: 6 + noiseAt(seed + 5) * 16,
    });
}

/** Rocks and trees leave room for the stops, with their signs and what is drawn beside them. */
function isOnTheWay(x: number, y: number): boolean {
  const isNearAStop = CAREER_POINTS.some(
    ([, [stopX, stopY]]) => x > stopX - 62 && x < stopX + 72 && y > stopY - 34 && y < stopY + 22,
  );
  return isNearAStop || Math.abs(y - STOP_POINTS.camp[1] + 8) < 30;
}

interface Rock {
  x: number;
  y: number;
  width: number;
}

function paintRock({ polygon }: Pixels, color: string, { x, y, width }: Rock) {
  polygon(color, [
    [x + 2, y],
    [x + width, y + 1],
    [x + width + 4, y + 5],
    [x + width / 2, y + 7],
    [x - 2, y + 4],
  ]);
}

function paintTree({ fill, polygon }: Pixels, x: number, y: number) {
  const branches = [
    [0, 11, '#235c3b'],
    [6, 8, '#2a6b45'],
    [11, 5, '#235c3b'],
  ] as const;
  for (const [height, reach, color] of branches) {
    polygon(color, [
      [x - reach, y - height],
      [x + reach, y - height],
      [x, y - height - 12],
    ]);
  }
  fill('#6b4628', [x - 1, y, 3, 4]);
}

function paintTrail({ fill }: Pixels) {
  const stopCount = Object.keys(STOP_POINTS).length;
  for (let along = 0; along < stopCount - 1; along += 1 / 12) {
    const [x, y] = pointOf({ along, aside: 0 });
    fill(RED, [x, y, 3, 2]);
  }
}
