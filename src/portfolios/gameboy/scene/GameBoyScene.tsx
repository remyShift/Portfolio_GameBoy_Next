'use client';

import { extend } from '@react-three/fiber';
import { DirectionalLight, Euler } from 'three';
import SceneCanvas from '@/scene/SceneCanvas';
import { useModel } from '@/scene/useModel';
import type { GameBoy } from '../gameBoy';
import GameBoyModel from './GameBoyModel';
import StudioReflections from './StudioReflections';

extend({ DirectionalLight });

const SCENE_OPTIONS = {
  camera: { fov: 25, near: 1, far: 60 },
  // Turned so that none of its lamps faces the screen of the console, which would look washed out from the front.
  scene: { environmentIntensity: 0.55, environmentRotation: new Euler(0, 0.85, 0) },
};

interface GameBoySceneProps {
  gameBoy: GameBoy;
  /** What the visitor drags to turn the console. */
  stage: HTMLElement;
  onFailure: (reason: unknown) => void;
}

export default function GameBoyScene({ gameBoy, stage, onFailure }: GameBoySceneProps) {
  const model = useModel('/models/gameboy.glb', onFailure);

  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <StudioReflections />
      <directionalLight position={[-4, 8, 6]} intensity={1.4} />
      {model && <GameBoyModel model={model} gameBoy={gameBoy} stage={stage} />}
    </SceneCanvas>
  );
}
