'use client';

import { useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Tour } from '../tour';
import { isVolvicAwake } from '../volvic';
import { createVolvic } from './volvic';

/** The cat of Rémy, who raises his head when the character passes his landing, unless the visitor prefers less motion. */
export default function VolvicOnTheLanding({ tour }: { tour: Tour }) {
  const [volvic] = useState(createVolvic);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => () => volvic.dispose(), [volvic]);

  useFrame((_, elapsed) => {
    const isAwake = isVolvicAwake(tour.character().position);
    volvic.wake(isAwake, tour.prefersLessMotion() ? Infinity : elapsed);
    if (!volvic.isStill()) invalidate();
  });

  return <primitive object={volvic.figure} />;
}
