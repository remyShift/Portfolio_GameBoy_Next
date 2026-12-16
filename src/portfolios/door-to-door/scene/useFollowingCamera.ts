'use client';

import { useCallback, useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { approach } from '@/scene/approach';
import { fitShot, turnOf } from '@/scene/fitShot';

// A little from above, to see the shadow on the ground.
const ANGLES = { azimuth: 0, elevation: 0.12 };
// The character with both arms out, on either side.
const CORNERS = [
  new Vector3(-190, -30, 0),
  new Vector3(190, -30, 0),
  new Vector3(-190, 530, 0),
  new Vector3(190, 530, 0),
];

// Why: what approach() takes for too small to see is a share of the screen, not a unit of the figure.
const SCREEN = 560;

/** Frames the character whatever the size of the screen. Returns what moves the camera after them, and tells whether it has to go on. */
export function useFollowingCamera(): (place: number, elapsed: number) => boolean {
  const camera = useThree((state) => state.camera);
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const placeRef = useRef(0);

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const halfHeight = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const shot = fitShot(CORNERS, ANGLES, { top: halfHeight, bottom: halfHeight, side: (halfHeight * width) / height });
    const turned = turnOf(shot);
    camera.quaternion.setFromRotationMatrix(turned);
    camera.position
      .set(0, 0, shot.distance)
      .applyMatrix4(turned)
      .add(new Vector3(placeRef.current, shot.y, shot.z));
    invalidate();
  }, [camera, width, height, invalidate]);

  return useCallback(
    (place, elapsed) => {
      placeRef.current = approach(placeRef.current / SCREEN, place / SCREEN, elapsed) * SCREEN;
      camera.position.setX(placeRef.current);
      return Math.abs(placeRef.current - place) > 1;
    },
    [camera],
  );
}
