'use client';

import { extend } from '@react-three/fiber';
import { DirectionalLight } from 'three';
import SceneCanvas from '@/scene/SceneCanvas';
import { useModel } from '@/scene/useModel';
import GameBoyModel from './GameBoyModel';
import StudioReflections from './StudioReflections';

extend({ DirectionalLight });

const SCENE_OPTIONS = {
  camera: { fov: 25, near: 1, far: 60 },
  scene: { environmentIntensity: 0.55 },
};

interface GameBoySceneProps {
  onFailure: (reason: unknown) => void;
}

export default function GameBoyScene({ onFailure }: GameBoySceneProps) {
  const model = useModel('/models/gameboy.glb', onFailure);

  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <StudioReflections />
      <directionalLight position={[-4, 8, 6]} intensity={1.4} />
      {model && <GameBoyModel model={model} />}
    </SceneCanvas>
  );
}
