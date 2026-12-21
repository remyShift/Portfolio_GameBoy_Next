'use client';

import { useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Tour } from '../tour';
import { isVolvicAwake } from '../volvic';
import { createVolvic } from './volvic';

// Why: the first frame after a rest counts all the time spent without drawing, and the head would jump.
const LONGEST_FRAME = 1 / 20;

/** The cat of Rémy, who raises his head when the character passes his landing, unless the visitor prefers less motion. */
export default function VolvicOnTheLanding({ tour }: { tour: Tour }) {
  const [volvic] = useState(createVolvic);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => () => volvic.dispose(), [volvic]);

  useFrame((_, elapsed) => {
    const isAwake = isVolvicAwake(tour.character().position);
    volvic.wake(isAwake, tour.prefersLessMotion() ? Infinity : Math.min(elapsed, LONGEST_FRAME));
    if (!volvic.isStill()) invalidate();
  });

  return <primitive object={volvic.figure} />;
}
