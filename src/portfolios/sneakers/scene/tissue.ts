import { DoubleSide, MathUtils, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { BOX_DEPTH, BOX_WIDTH } from './boxShape';

const COLUMNS = 16;
const ROWS = 18;
const LENGTH = BOX_WIDTH * 0.62;
const TISSUE = '#fffdf9';

/** A sheet of tissue paper held by one edge, on one side of the box. It rolls outwards as it opens, from 0 to 1. */
export function createTissue(side: -1 | 1, height: number): Mesh<PlaneGeometry, MeshStandardMaterial> {
  const geometry = new PlaneGeometry(1, 1, COLUMNS, ROWS);
  const material = new MeshStandardMaterial({ color: TISSUE, side: DoubleSide, roughness: 0.9 });
  const sheet = new Mesh(geometry, material);
  sheet.castShadow = true;
  sheet.receiveShadow = true;
  sheet.position.set(side * (BOX_WIDTH / 2 - 0.05), height, 0);
  // Why: its points move, and the box it was made in no longer holds them.
  sheet.frustumCulled = false;
  return sheet;
}

/** Folds a sheet made by `createTissue`. */
export function foldTissue(sheet: Mesh<PlaneGeometry>, { side, opening }: { side: -1 | 1; opening: number }) {
  const points = sheet.geometry.attributes.position;
  if (!points) return;
  for (let row = 0; row <= ROWS; row += 1) {
    const z = (row / ROWS - 0.5) * (BOX_DEPTH - 0.12);
    // The middle of the sheet goes first, its corners after.
    const lag = Math.min(Math.max(opening * 1.35 - 0.35 * Math.abs(row / ROWS - 0.5) * 2, 0), 1);
    rowOf({ side, lag, z, row }).forEach(([x, y, depth], column) =>
      points.setXYZ(row * (COLUMNS + 1) + column, x, y, depth),
    );
  }
  points.needsUpdate = true;
  sheet.geometry.computeVertexNormals();
}

/** The points of a row of the sheet, from the edge that holds it. */
function rowOf({ side, lag, z, row }: { side: -1 | 1; lag: number; z: number; row: number }) {
  let [x, y] = [0, 0];
  return Array.from({ length: COLUMNS + 1 }, (_, column) => {
    const along = column / COLUMNS;
    const angle = lag * angleWhenOpen(along);
    if (column > 0) [x, y] = [x + (Math.cos(angle) * LENGTH) / COLUMNS, y + (Math.sin(angle) * LENGTH) / COLUMNS];
    const point = row * (COLUMNS + 1) + column;
    const crumple = creaseOf(point, side) + Math.sin(z * 5 + along * 4) * 0.014 * along + (side > 0 ? 0.012 : 0);
    return [-side * x, y + crumple, z * (1 - 0.05 * along * lag)] as const;
  });
}

// Radians: up along the wall, then over its edge and down outside the box.
const UP = Math.PI / 2;
const DOWN = 4.45;
const OVER_THE_EDGE = { from: 0.12, to: 0.3 };

/**
 * Where the sheet goes, at each point along it, once open. Why over the edge: the object that rises is as wide as the
 * box, and a sheet left standing inside it would cross it.
 */
function angleWhenOpen(along: number): number {
  return UP + (DOWN - UP) * MathUtils.smoothstep(along, OVER_THE_EDGE.from, OVER_THE_EDGE.to);
}

/** A small crease that is always the same at the same point. */
function creaseOf(point: number, side: number): number {
  return ((Math.sin(point * 12.9898 + side) * 43758.5453) % 1) * 0.02;
}
