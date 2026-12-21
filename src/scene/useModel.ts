'use client';

import { useEffect, useState } from 'react';
import type { Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { freeObject } from './freeObject';

/** Loads a model, and frees it when the scene goes away: React Three Fiber does not free what it did not create. */
export function useModel(url: string, onFailure: (reason: unknown) => void): Object3D | null {
  const [model, setModel] = useState<Object3D | null>(null);

  useEffect(() => {
    let isDiscarded = false;
    let loadedModel: Object3D | null = null;

    new GLTFLoader().loadAsync(url).then(({ scene }) => {
      if (isDiscarded) {
        freeObject(scene);
        return;
      }
      loadedModel = scene;
      setModel(scene);
    }, onFailure);

    return () => {
      isDiscarded = true;
      setModel(null);
      if (loadedModel) freeObject(loadedModel);
    };
  }, [url, onFailure]);

  return model;
}
