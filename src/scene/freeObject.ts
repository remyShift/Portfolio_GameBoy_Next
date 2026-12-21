import { LineSegments, type Material, Mesh, type Object3D, Texture } from 'three';

/** Frees what an object keeps on the graphics card, with everything in it: React Three Fiber only frees what it created. */
export function freeObject(object: Object3D) {
  object.traverse((node) => {
    if (!(node instanceof Mesh || node instanceof LineSegments)) return;
    node.geometry.dispose();
    [node.material].flat().forEach(freeMaterial);
  });
}

function freeMaterial(material: Material) {
  Object.values(material)
    .filter((property) => property instanceof Texture)
    .forEach(freeTexture);
  material.dispose();
}

function freeTexture(texture: Texture) {
  if (texture.image instanceof ImageBitmap) texture.image.close();
  texture.dispose();
}
