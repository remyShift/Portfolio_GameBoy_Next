import {
  type BufferGeometry,
  CylinderGeometry,
  type Group,
  LatheGeometry,
  type Material,
  Mesh,
  MeshStandardMaterial,
  type MeshStandardMaterialParameters,
  type Object3D,
  Texture,
  Vector2,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** What rises out of an open box. About 1.8 wide, its lowest middle at 0. */
export interface Thing {
  group: Group;
  /** Moves it as it is at this time, in seconds. */
  tick: (time: number) => void;
}

export function standard(colour: string, parameters: MeshStandardMaterialParameters = {}): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: colour, roughness: 0.5, ...parameters });
}

/** A box with its edges rounded, as wide, high and deep as given. */
export function rounded([width, height, depth]: [number, number, number], radius = 0.04): RoundedBoxGeometry {
  return new RoundedBoxGeometry(width, height, depth, 4, radius);
}

/** As wide at its top and at its bottom as given, then as high. */
export function cylinder([top, bottom, height]: [number, number, number], segments = 48): CylinderGeometry {
  return new CylinderGeometry(top, bottom, height, segments);
}

/** Turned around the vertical, from points of its outline as [distance to the axis, height]. */
export function lathe(points: [number, number][]): LatheGeometry {
  return new LatheGeometry(
    points.map(([x, y]) => new Vector2(x, y)),
    56,
  );
}

interface Part {
  geometry: BufferGeometry;
  material: Material | Material[];
  at?: [number, number, number];
}

/** Adds a part that casts its shadow and takes those of the others. */
export function addMesh(parent: Object3D, { geometry, material, at = [0, 0, 0] }: Part): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Frees everything a thing is made of: shapes, materials and what is printed on them. */
export function disposeThing({ group }: Pick<Thing, 'group'>) {
  group.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    part.geometry.dispose();
    for (const material of [part.material].flat()) {
      if ('map' in material && material.map instanceof Texture) material.map.dispose();
      material.dispose();
    }
  });
}
