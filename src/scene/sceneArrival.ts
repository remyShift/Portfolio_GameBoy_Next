'use client';

import { useFrame } from '@react-three/fiber';
import { createObservable, type Observed } from './observable';

const isDrawn = createObservable(false);

/** Whether the scene of the page can be seen. What hides it while it loads can go. */
export const isSceneDrawn: Observed<boolean> = isDrawn;

/** For the main part of the scene of a page: tells everybody once it has been drawn. */
export function useSceneArrival() {
  useFrame(() => {
    // Why later: the scene is drawn after this, and seen with the next image of the screen.
    if (!isDrawn.get()) requestAnimationFrame(() => isDrawn.set(true));
  });
}
