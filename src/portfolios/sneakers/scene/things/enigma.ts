import { BoxGeometry, Color, Group, InstancedMesh, type Material, Matrix4 } from 'three';
import { standard, type Thing } from './parts';

/** The size of a voxel, in the units of the scene. */
const VOXEL = 0.085;
/** The palette of Pico-8, where Enigma was made. */
const COLOURS: Record<string, string> = {
  g: '#00c853',
  d: '#0a8f3c',
  b: '#a0522d',
  n: '#6b3a22',
  r: '#ff004d',
  k: '#b0003a',
  y: '#ffec27',
  w: '#fff1e8',
  s: '#ffccaa',
  o: '#ffa300',
  l: '#1d2b53',
  e: '#c2c3c7',
  c: '#ffffff',
};
/** Drawn from the top, a letter for each colour of the palette, a dot for nothing. */
const GOBLIN = [
  'r.......r',
  'rr.rrr.rr',
  '.rrrrrrr.',
  '.rywrywr.',
  '.rylrlyr.',
  '.rrrrrrr.',
  '..rwwwr..',
  '..bbbbb..',
  '.rbbobbr.',
  '.r.bbb.r.',
  '...k.k...',
];
const GRANDFATHER = ['.eee.', 'eeeee', 'essse', 'slsls', 'swwws', '.www.', 'lllll', 'lllll', '.l.l.'];
const CLOUD = ['.cc.', 'cccc'];
const TREE = ['.ddd.', 'ddgdd', 'dgggd', '.ddd.', '..b..', '..b..'];
const ISLAND = { halfWidth: 10, halfDepth: 8, radii: [10.4, 8.4] as const };

/** A voxel at its place, counted in voxels, and its colour. */
type Voxel = [number, number, number, string];

/** An island floating in the sky, cut by a river of lava: a goblin jumps on one side, a grandfather waits on the other. */
export function createEnigma(): Thing {
  const island = new Group();
  island.position.y = 0.62;
  const goblin = spriteOf(GOBLIN, 4);
  goblin.position.set(-5 * VOXEL, 0, 2 * VOXEL);
  const grandfather = spriteOf(GRANDFATHER, 3);
  grandfather.position.set(7 * VOXEL, 0, -VOXEL);
  const lava = standard('#ff6a00', { emissive: '#ff2a00', emissiveIntensity: 0.3 });
  const river = voxelsOf(
    cellsOfTheIsland()
      .filter(isLava)
      .map(([x, z]) => [x, 0, z, '#fff']),
    { size: VOXEL, material: lava },
  );
  river.position.y = -0.035;
  const cloud = voxelsOf(voxelsOfDrawing(CLOUD, 2), { size: VOXEL * 1.25 });
  island.add(voxelsOf([...groundOf(), ...treeOf()], { size: VOXEL }), river, goblin, grandfather, cloud);
  const group = new Group();
  group.add(island);
  return {
    group,
    tick: (time) => {
      goblin.position.y = Math.abs(Math.sin(time * 4)) * 0.16;
      goblin.rotation.y = 0.35 + Math.sin(time * 2) * 0.25;
      grandfather.rotation.y = -0.5 + Math.sin(time * 9) * 0.08;
      lava.emissiveIntensity = 0.3 + Math.sin(time * 3) * 0.15;
      cloud.position.set(Math.sin(time * 0.5) * 0.5 - 0.1, 1.35, -0.3);
      island.position.y = 0.62 + Math.sin(time * 1.4) * 0.04;
    },
  };
}

/** Every column of the island, seen from above, as [x, z]. */
function cellsOfTheIsland(): [number, number][] {
  const { halfWidth, halfDepth, radii } = ISLAND;
  const across = (half: number) => Array.from({ length: half * 2 + 1 }, (_, index) => index - half);
  return across(halfWidth)
    .flatMap((x) => across(halfDepth).map((z): [number, number] => [x, z]))
    .filter(([x, z]) => Math.hypot(x / radii[0], z / radii[1]) <= 1);
}

/** A river that winds across the island. */
function isLava([x, z]: [number, number]): boolean {
  return Math.abs(x - 2 - Math.round(Math.sin(z * 0.7) * 1.4)) < 2;
}

/** Grass on top, earth under it, deeper in the middle. */
function groundOf(): Voxel[] {
  return cellsOfTheIsland().flatMap(([x, z]) => {
    const middle = 1 - Math.hypot(x / ISLAND.radii[0], z / ISLAND.radii[1]);
    const depth = Math.round(middle * 6 + ((x * 7 + z * 13) & 1));
    const grass: Voxel[] = isLava([x, z]) ? [] : [[x, 0, z, (x * 3 + z * 5) % 7 ? COLOURS.g! : COLOURS.d!]];
    const earth = Array.from({ length: depth }, (_, below): Voxel => [
      x,
      -below - 1,
      z,
      below < 1 ? COLOURS.b! : COLOURS.n!,
    ]);
    return [...grass, ...earth];
  });
}

function treeOf(): Voxel[] {
  return voxelsOfDrawing(TREE, 3).map(([x, y, z, colour]) => [x - 8 + (TREE[0]!.length - 1) / 2, y, z - 5 + 1, colour]);
}

/** A drawing given some depth, its feet in the middle at 0. */
function voxelsOfDrawing(rows: string[], depth: number): Voxel[] {
  return rows.flatMap((row, line) =>
    [...row].flatMap((letter, column) => {
      const colour = COLOURS[letter];
      if (!colour) return [];
      const x = column - (row.length - 1) / 2;
      return Array.from({ length: depth }, (_, layer): Voxel => [
        x,
        rows.length - line,
        layer - (depth - 1) / 2,
        colour,
      ]);
    }),
  );
}

function spriteOf(rows: string[], depth: number): Group {
  const sprite = new Group();
  sprite.add(voxelsOf(voxelsOfDrawing(rows, depth), { size: VOXEL }));
  return sprite;
}

/** All the voxels in one drawing call. */
function voxelsOf(voxels: Voxel[], { size, material }: { size: number; material?: Material }): InstancedMesh {
  const mesh = new InstancedMesh(
    new BoxGeometry(size, size, size),
    material ?? standard('#fff', { roughness: 0.75 }),
    voxels.length,
  );
  const [placing, colour] = [new Matrix4(), new Color()];
  voxels.forEach(([x, y, z, painted], index) => {
    mesh.setMatrixAt(index, placing.makeTranslation(x * size, y * size, z * size));
    if (!material) mesh.setColorAt(index, colour.set(painted));
  });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  // Why: its instances are not where its one box is.
  mesh.frustumCulled = false;
  return mesh;
}
