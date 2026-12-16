'use client';

import { extend } from '@react-three/fiber';
import { Group } from 'three';
import SceneCanvas from '@/scene/SceneCanvas';
import ClimbingCharacter, { type ClimbingCharacterProps } from './ClimbingCharacter';

extend({ Group });

const SCENE_OPTIONS = { camera: { fov: 32, near: 100, far: 12000 }, scene: {} };

interface TourSceneProps extends ClimbingCharacterProps {
  onFailure: (reason: unknown) => void;
}

export default function TourScene({ onFailure, ...tour }: TourSceneProps) {
  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <ClimbingCharacter {...tour} />
    </SceneCanvas>
  );
}
