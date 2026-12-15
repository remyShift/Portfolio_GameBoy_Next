'use client';

import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import type { Object3D } from 'three';
import { useObservable } from '@/scene/useObservable';
import type { GameBoy } from '../gameBoy';
import { materialOf } from './nodes';
import { createTestCard, MARKER_AT_START, markerAfter } from './testCard';

/** Shows on the screen of the model what the buttons do. */
export function useTestCard(model: Object3D, { buttons, screen, volumeWheel }: GameBoy) {
  const held = useObservable(buttons.held);
  const { palette, isLit } = useObservable(screen);
  const notch = useObservable(volumeWheel.notch);
  const [marker, setMarker] = useState(MARKER_AT_START);
  const [testCard] = useState(createTestCard);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => buttons.onPress(({ button }) => setMarker((shown) => markerAfter(shown, button))), [buttons]);

  useEffect(() => {
    const material = materialOf(model, 'Screen');
    material.emissiveMap = testCard.texture;
    material.needsUpdate = true;
    return () => testCard.texture.dispose();
  }, [model, testCard]);

  useEffect(() => {
    testCard.draw({ palette, held, notch, marker });
    invalidate();
  }, [testCard, palette, held, notch, marker, invalidate]);

  useEffect(() => {
    materialOf(model, 'Screen').emissive.set(isLit ? 'white' : 'black');
    materialOf(model, 'Button_Light').emissiveIntensity = isLit ? 1 : 0;
    invalidate();
  }, [model, isLit, invalidate]);
}
