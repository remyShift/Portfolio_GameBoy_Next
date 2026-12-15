'use client';

import { useEffect, useState } from 'react';
import { type Material, Mesh, type Object3D, Texture } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Loads a model, and frees it when the scene goes away: React Three Fiber does not free what it did not create. */
export function useModel(url: string, onFailure: (reason: unknown) => void): Object3D | null {
  const [model, setModel] = useState<Object3D | null>(null);

  useEffect(() => {
    let isDiscarded = false;
    let loadedModel: Object3D | null = null;

    new GLTFLoader().loadAsync(url).then(({ scene }) => {
      if (isDiscarded) {
        freeModel(scene);
        return;
      }
      loadedModel = scene;
      setModel(scene);
    }, onFailure);

    return () => {
      isDiscarded = true;
      setModel(null);
      if (loadedModel) freeModel(loadedModel);
    };
  }, [url, onFailure]);

  return model;
}

function freeModel(model: Object3D) {
  model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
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
