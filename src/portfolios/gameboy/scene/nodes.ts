import { Mesh, MeshStandardMaterial, type Object3D } from 'three';

export function nodeOf(model: Object3D, name: string): Object3D {
  const node = model.getObjectByName(name);
  if (!node) throw new Error(`The GameBoy model has no node named ${name}`);
  return node;
}

export function materialOf(model: Object3D, name: string): MeshStandardMaterial {
  const node = nodeOf(model, name);
  if (!(node instanceof Mesh) || !(node.material instanceof MeshStandardMaterial)) {
    throw new Error(`The node ${name} of the GameBoy model has no standard material`);
  }
  return node.material;
}
