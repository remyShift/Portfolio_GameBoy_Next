import { CatmullRomCurve3, CircleGeometry, Group, Mesh, RingGeometry, TubeGeometry, Vector3 } from 'three';
import { type Chance, createChance } from '../chance';
import { CLEAR } from '../palette';
import { type Painter, print } from '../painter';
import { addBox, addMesh, addPlane, dim, flat } from '../parts';

// In the units of the scene. The ground floor is 3.3 high.
const GROUND_FLOOR = 3.3;
const WIDTH = 12;
const HEIGHT = 9.2;
const PIXELS = 170;

/** A building of dark brick, that only the shop lights, from below. */
export function createFacade(): Group {
  const facade = new Group();
  const wall = print([WIDTH * PIXELS, HEIGHT * PIXELS], paintBricks);
  addPlane(facade, [WIDTH, HEIGHT], {
    material: flat('#fff', { map: wall }),
    at: [0, GROUND_FLOOR + HEIGHT / 2, 0],
  });
  const stone = flat('#fff', { map: print([256, 512], paintStone) });
  for (const side of [-1, 1]) {
    addPlane(facade, [2.9, GROUND_FLOOR], { material: stone, at: [side * 4.55, 1.65, 0.01] });
    addBox(facade, [0.16, GROUND_FLOOR, 0.3], { material: flat('#26282b'), at: [side * 3.1, 1.65, 0.02] });
    // The buildings next door.
    addPlane(facade, [14, 14], { material: flat('#0b0b0d'), at: [side * 12.95, 7, -0.02] });
  }
  addBox(facade, [WIDTH, 0.12, 0.5], { material: flat('#2a2b2e'), at: [0, GROUND_FLOOR, 0.1] });
  facade.add(createAirConditioner(1.32), createAirConditioner(-0.9), ...createCables());
  return facade;
}

function paintBricks(painter: Painter) {
  const { width, height } = painter;
  const chance = createChance(7);
  painter.cover('#17171a');
  for (let row = 0; row * 13 < height; row++) paintRowOfBricks(painter, row, chance);
  for (const y of [5.5, 8.3]) {
    const isTopFloor = y > 8;
    paintWindow(painter, [-1.35, y], isTopFloor ? LIT : UNLIT);
    paintWindow(painter, [0.35, y], UNLIT);
    paintWindow(painter, [-4.6, y], isTopFloor ? UNLIT : LIT);
    paintWindow(painter, [3.6, y], UNLIT);
  }
  for (const pipe of [2.05, -5.2]) paintPipe(painter, (pipe + WIDTH / 2) * PIXELS);
  painter.stretched([width / 2, height], [1.5, 1], () => {
    const reach = 3.5 * PIXELS;
    const fromBelow = painter.around(
      [0, 0],
      [60, reach],
      [
        [0, 'rgba(214,240,226,.4)'],
        [0.45, 'rgba(190,225,208,.13)'],
        [1, CLEAR],
      ],
    );
    painter.rect(fromBelow, [-width, -4 * PIXELS, 2 * width, 4 * PIXELS]);
  });
  const nightAbove = painter.along(
    [
      [0, 0],
      [0, height * 0.6],
    ],
    [
      [0, 'rgba(4,5,8,.8)'],
      [1, 'rgba(4,5,8,0)'],
    ],
  );
  painter.rect(nightAbove, [0, 0, width, height * 0.6]);
}

function paintRowOfBricks(painter: Painter, row: number, chance: Chance) {
  for (let x = row % 2 ? -21 : 0; x < painter.width; x += 42) {
    const grey = 26 + chance(0, 15);
    painter.rect(`rgb(${grey + 5},${grey},${grey})`, [x, row * 13, 40, 11]);
  }
}

/** The light behind a window: its colours from a corner to the other, and its blind if it is drawn. */
interface Pane {
  colours: [string, string, string];
  blind: string;
}
const LIT: Pane = { colours: ['#c99a5c', '#aa7d48', '#8a5f33'], blind: 'rgba(60,32,14,.35)' };
const UNLIT: Pane = { colours: ['#20262c', '#0e1114', '#171c20'], blind: CLEAR };

/** Its place is its bottom left corner, in the units of the scene. */
function paintWindow(painter: Painter, [left, bottom]: [number, number], { colours, blind }: Pane) {
  const [wide, high] = [1.15 * PIXELS, 1.35 * PIXELS];
  const x = (left + WIDTH / 2) * PIXELS;
  const y = painter.height - (bottom - GROUND_FLOOR) * PIXELS;
  const top = y - high;
  painter.rect('#0b0b0d', [x - 9, top - 9, wide + 18, high + 18]);
  painter.rect('#3a3b3f', [x - 14, y + 9, wide + 28, 11]);
  const light = painter.along(
    [
      [x, top],
      [x + wide, y],
    ],
    colours.map((colour, index) => [index / 2, colour]),
  );
  painter.rect(light, [x, top, wide, high]);
  for (let slat = 0; slat < wide; slat += 13) painter.rect(blind, [x + slat, top, 5, high]);
  painter.rect('#050506', [x + wide / 2 - 4, top, 8, high]);
  painter.rect('#050506', [x, y - high * 0.3, wide, 5]);
  painter.fill('rgba(255,255,255,.05)', (path) => {
    path.moveTo(x + wide * 0.1, y);
    path.lineTo(x + wide * 0.32, top);
    path.lineTo(x + wide * 0.44, top);
    path.lineTo(x + wide * 0.22, y);
  });
}

function paintPipe(painter: Painter, x: number) {
  painter.rect('#2b2c30', [x, 0, 15, painter.height]);
  for (let y = 90; y < painter.height; y += 260) painter.rect('#2b2c30', [x - 5, y, 25, 9]);
}

function paintStone(painter: Painter) {
  const chance = createChance(11);
  painter.cover('#1d1e21');
  for (let row = 0; row < 4; row++) {
    const grey = 34 + chance(0, 8);
    painter.rect(`rgb(${grey},${grey},${grey + 2})`, [3, row * 128 + 3, 250, 122]);
  }
  for (let grain = 0; grain < 1500; grain++)
    painter.rect(`rgba(255,255,255,${chance(0, 0.05)})`, [chance(0, 256), chance(0, 512), 2, 2]);
}

/** On the second floor, over the shop. */
function createAirConditioner(x: number): Group {
  const unit = new Group();
  unit.position.set(x, 7.62, 0.28);
  addBox(unit, [0.82, 0.56, 0.36], { material: dim('#b9bab4', { light: 0.22 }) });
  addMesh(unit, new CircleGeometry(0.21, 28), { material: flat('#0d0e10'), at: [-0.12, 0, 0.185] });
  const grille = flat('#3a3c3e');
  for (let ring = 0; ring < 4; ring++) {
    const radius = 0.045 + ring * 0.045;
    addMesh(unit, new RingGeometry(radius, radius + 0.007, 28), { material: grille, at: [-0.12, 0, 0.19] });
  }
  addBox(unit, [0.9, 0.04, 0.4], { material: flat('#17181a'), at: [0, -0.31, 0] });
  return unit;
}

/** Each one from the left to the right of the street, as high as given, with how much it hangs and how far it is. */
const CABLES = [
  { from: 8.9, to: 7.5, hanging: 0.6, z: 3 },
  { from: 9.2, to: 7.9, hanging: 0.7, z: 3.1 },
  { from: 7.4, to: 9.1, hanging: 0.5, z: 3.4 },
];

function createCables(): Mesh[] {
  const black = flat('#050506');
  return CABLES.map(({ from, to, hanging, z }) => {
    const points = Array.from({ length: 24 }, (_, index) => {
      const along = index / 23;
      return new Vector3(-5 + along * 10, from + (to - from) * along - Math.sin(along * Math.PI) * hanging, z);
    });
    return new Mesh(new TubeGeometry(new CatmullRomCurve3(points), 40, 0.014, 5), black);
  });
}
