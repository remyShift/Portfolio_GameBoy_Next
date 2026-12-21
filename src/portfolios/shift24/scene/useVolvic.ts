'use client';

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Box3, type Group, Vector3 } from 'three';
import { useModel } from '@/scene/useModel';

/** Made in Blender by `models/volvic/build.py` (ADR 0012). */
const VOLVIC = '/models/volvic.glb';
// As long as his cushion, in the units of the scene.
const LENGTH = 0.92;

/** Lays Volvic, the cat of Rémy, asleep on his cushion, once his model is there. */
export function useVolvic(bed: Group) {
  const invalidate = useThree((state) => state.invalidate);
  const volvic = useModel(VOLVIC, reportMissingVolvic);

  useEffect(() => {
    if (!volvic) return;
    const outline = new Box3().setFromObject(volvic);
    const [size, middle] = [outline.getSize(new Vector3()), outline.getCenter(new Vector3())];
    const scale = LENGTH / Math.max(size.x, size.z);
    bed.scale.setScalar(scale);
    volvic.position.sub(new Vector3(middle.x, outline.min.y, middle.z));
    bed.add(volvic);
    invalidate();
    return () => {
      bed.remove(volvic);
    };
  }, [bed, volvic, invalidate]);
}

// Why it does not give up on the scene: without him, the shop still says all it has to say.
function reportMissingVolvic(reason: unknown) {
  console.error(reason);
}
