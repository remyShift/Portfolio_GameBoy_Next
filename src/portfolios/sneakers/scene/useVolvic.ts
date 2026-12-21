'use client';

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Mesh } from 'three';
import { useModel } from '@/scene/useModel';
import type { EmptyDrawnBox } from './box';

/** Made in Blender by `models/volvic/build.py` (ADR 0012). */
const VOLVIC = '/models/volvic.glb';

/** Lays Volvic, the cat of Rémy, asleep on the bed of the empty box, once his model is there. */
export function useVolvic(emptyBox: EmptyDrawnBox) {
  const invalidate = useThree((state) => state.invalidate);
  const volvic = useModel(VOLVIC, reportMissingVolvic);

  useEffect(() => {
    if (!volvic) return;
    volvic.traverse((part) => {
      if (part instanceof Mesh) Object.assign(part, { castShadow: true, receiveShadow: true });
    });
    emptyBox.bed.add(volvic);
    invalidate();
    return () => {
      emptyBox.bed.remove(volvic);
    };
  }, [emptyBox, volvic, invalidate]);
}

// Why it does not give up on the scene: without him, the pile still says all it has to say.
function reportMissingVolvic(reason: unknown) {
  console.error(reason);
}
