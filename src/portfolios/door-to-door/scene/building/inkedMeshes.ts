import { type BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial } from 'three';
import { inkSketch } from './inkSketch';
import type { Sketch } from './sketch';

/** What turns a sketch into something to show. */
export interface InkedMeshes {
  meshOf: (sketch: Sketch) => Mesh;
  /** Draws every line again, a little differently. */
  redraw: () => void;
  dispose: () => void;
}

/** Meshes that share the drawings of their sketch: ten floors are drawn once. */
export function createInkedMeshes(): InkedMeshes {
  const material = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, toneMapped: false });
  const drawingsOf = new Map<Sketch, BufferGeometry[]>();
  const meshes: { mesh: Mesh; drawings: BufferGeometry[] }[] = [];
  let shown = 0;

  return {
    meshOf: (sketch) => {
      const drawings = drawingsOf.get(sketch) ?? inkSketch(sketch);
      drawingsOf.set(sketch, drawings);
      const mesh = new Mesh(drawings[0], material);
      meshes.push({ mesh, drawings });
      return mesh;
    },
    redraw: () => {
      shown += 1;
      for (const { mesh, drawings } of meshes) mesh.geometry = drawings[shown % drawings.length] ?? mesh.geometry;
    },
    dispose: () => {
      material.dispose();
      for (const drawings of drawingsOf.values()) drawings.forEach((drawing) => drawing.dispose());
    },
  };
}
