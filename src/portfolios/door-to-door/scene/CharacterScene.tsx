'use client';

import { extend } from '@react-three/fiber';
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import SceneCanvas from '@/scene/SceneCanvas';
import type { Tour } from '../tour';
import Landing from './Landing';
import PaperCharacter from './PaperCharacter';

extend({ Group, Mesh, MeshBasicMaterial, PlaneGeometry });

const SCENE_OPTIONS = { camera: { fov: 24, near: 100, far: 9000 }, scene: {} };

interface CharacterSceneProps {
  tour: Tour;
  onFailure: (reason: unknown) => void;
}

export default function CharacterScene({ tour, onFailure }: CharacterSceneProps) {
  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <Landing />
      <PaperCharacter tour={tour} />
    </SceneCanvas>
  );
}
