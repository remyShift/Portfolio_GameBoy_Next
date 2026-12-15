'use client';

import { useEffect, useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { type BufferGeometry, Mesh, MeshStandardMaterial, type Object3D, SRGBColorSpace, Texture } from 'three';
import { SHOWN_PROJECTS, type ShownProject } from '@/portfolios/gameboy/mountain/mountainScreen';
import { materialOf, nodeOf } from '../nodes';
import type { ProjectPictures } from './useProjectPictures';

const PLASTICS: Record<ShownProject, string> = {
  'e-commerce': '#8a1c2c',
  kasten: '#d9551e',
  kicksfolio: '#e8b12c',
  'drumn-learn': '#5a3f9e',
  enigma: '#1d6b43',
};
// A label is often seen at an angle.
const LABEL_SHARPNESS = 4;

/** A copy of the cartridge of the model for each project, in its colour and with its picture. */
export function useCartridgeCopies(model: Object3D, pictures: ProjectPictures): Record<ShownProject, Object3D> {
  const invalidate = useThree((state) => state.invalidate);
  const copies = useMemo(() => {
    const copyFor = (project: ShownProject) => copyOf(nodeOf(model, 'Cartridge'), PLASTICS[project]);
    return {
      'e-commerce': copyFor('e-commerce'),
      kasten: copyFor('kasten'),
      kicksfolio: copyFor('kicksfolio'),
      'drumn-learn': copyFor('drumn-learn'),
      enigma: copyFor('enigma'),
    };
  }, [model]);

  useLayoutEffect(() => {
    nodeOf(model, 'Cartridge').visible = false;
    return () => Object.values(copies).forEach((copy) => meshesOf(copy).forEach(({ material }) => material.dispose()));
  }, [model, copies]);

  useEffect(() => {
    const labels = SHOWN_PROJECTS.flatMap((project) => {
      const picture = pictures[project];
      if (!picture) return [];
      const material = materialOf(copies[project], 'Cartridge_Label');
      material.map = labelOf(picture);
      material.needsUpdate = true;
      return [material.map];
    });
    invalidate();
    return () => labels.forEach((label) => label.dispose());
  }, [copies, pictures, invalidate]);

  return copies;
}

/** Why: the shapes stay those of the model, which frees them. Only the materials are new. */
function copyOf(cartridge: Object3D, color: string): Object3D {
  const copy = cartridge.clone();
  copy.visible = true;
  for (const mesh of meshesOf(copy)) {
    const material = mesh.material.clone();
    if (material.name === 'Cartridge_Plastic') material.color.set(color);
    mesh.material = material;
  }
  return copy;
}

type StandardMesh = Mesh<BufferGeometry, MeshStandardMaterial>;

function meshesOf(copy: Object3D): StandardMesh[] {
  const meshes: StandardMesh[] = [];
  copy.traverse((node) => {
    if (node instanceof Mesh && node.material instanceof MeshStandardMaterial) meshes.push(node);
  });
  return meshes;
}

function labelOf(picture: HTMLImageElement | HTMLCanvasElement): Texture {
  const texture = new Texture(picture);
  texture.colorSpace = SRGBColorSpace;
  // As for any picture set by hand on a glTF model.
  texture.flipY = false;
  texture.anisotropy = LABEL_SHARPNESS;
  texture.needsUpdate = true;
  return texture;
}
