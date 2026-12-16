'use client';

import { useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Tour } from '../tour';
import { createPuppet } from './puppet';
import { useFollowingCamera } from './useFollowingCamera';

// Why: the first frame after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;

/** The character, drawn again only while they move. */
export default function PaperCharacter({ tour }: { tour: Tour }) {
  const [puppet] = useState(createPuppet);
  const followWithCamera = useFollowingCamera();
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => tour.onRequest(invalidate), [tour, invalidate]);

  useEffect(() => {
    let isDiscarded = false;
    // The name that next/font gives to the font of the page.
    const fontFamily = getComputedStyle(document.documentElement).getPropertyValue('--font-londrina');
    void document.fonts.load(`900 10px ${fontFamily}`).then(() => {
      if (isDiscarded) return;
      puppet.letterCooler(fontFamily);
      invalidate();
    });
    return () => {
      isDiscarded = true;
      puppet.dispose();
    };
  }, [puppet, invalidate]);

  useFrame((_, elapsed) => {
    const passed = Math.min(elapsed, LONGEST_FRAME);
    tour.advance(passed);
    const character = tour.character();
    puppet.play(character, tour.prefersLessMotion());
    const isFollowing = followWithCamera(character.place, tour.prefersLessMotion() ? Infinity : passed);
    if (isFollowing || !tour.isAtRest()) invalidate();
  });

  return <primitive object={puppet.figure} />;
}
