'use client';

import { useLayoutEffect, useRef } from 'react';
import { extend, useFrame } from '@react-three/fiber';
import { DirectionalLight, Euler, Mesh, type Object3D, PlaneGeometry, ShadowMaterial, type Texture } from 'three';
import { PORTFOLIOS, type Portfolio } from '@/lib/portfolioChoice';
import SceneCanvas from '@/scene/SceneCanvas';
import { useModel } from '@/scene/useModel';
import { useReflections } from '@/scene/useReflections';
import type { Draw, Stage } from '../draw';
import { pegCountFor, seatsFor } from '../seats';
import { SPIN_SECONDS, spinAt } from '../spin';
import { assembleWheel, type Wheel as AssembledWheel } from './assembleWheel';
import { pushPointer } from './pushPointer';
import { createGoldStudio, createLightRoom } from './rooms';
import { FIELD_OF_VIEW, placeCamera, shotAt, shotsFor } from './shots';

extend({ DirectionalLight, Mesh, PlaneGeometry, ShadowMaterial });

export const WHEEL_MODEL = '/models/wheel.glb';

const SCENE_OPTIONS = {
  camera: { fov: FIELD_OF_VIEW, near: 0.2, far: 90 },
  scene: { environmentIntensity: 0.55, environmentRotation: new Euler(0, 0.85, 0) },
  // Why: the softer ones compare depths in a way that Safari gets wrong, seen in the
  // simulator of an iPhone: all the ground turns dark.
  shadows: 'basic' as const,
};
const SEATS = seatsFor(PORTFOLIOS);
const PEG_COUNT = pegCountFor(SEATS.length);
const GROUND = -5.06;

interface WheelSceneProps {
  /** The one that was drawn. */
  portfolio: Portfolio;
  draw: Draw;
  onFailure: (reason: unknown) => void;
}

export default function WheelScene({ onFailure, ...drawn }: WheelSceneProps) {
  const model = useModel(WHEEL_MODEL, onFailure);

  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <Light />
      {model && <Wheel model={model} {...drawn} />}
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <shadowMaterial opacity={0.18} />
      </mesh>
    </SceneCanvas>
  );
}

function Light() {
  const reflections = useReflections(createLightRoom);

  return (
    <>
      {reflections && <primitive object={reflections} attach="environment" />}
      <directionalLight
        position={[-5, 9, 9]}
        intensity={1.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-normalBias={0.02}
      />
    </>
  );
}

interface WheelProps extends Omit<WheelSceneProps, 'onFailure'> {
  model: Object3D;
}

function Wheel({ model, ...drawn }: WheelProps) {
  const gold = useReflections(createGoldStudio);
  return gold && <TurningWheel model={model} gold={gold} {...drawn} />;
}

function TurningWheel({ model, gold, portfolio, draw }: WheelProps & { gold: Texture }) {
  const wheelRef = useRef<AssembledWheel>(null);
  const isDrawnRef = useRef(false);

  useLayoutEffect(() => {
    const wheel = assembleWheel(model, SEATS, gold);
    wheelRef.current = wheel;
    return wheel.dispose;
  }, [model, gold]);

  useFrame(({ camera, size, invalidate }, elapsed) => {
    const wheel = wheelRef.current;
    // Why: the first drawing takes the longest. The wheel starts with the next one, so that nobody misses the push.
    if (isDrawnRef.current) draw.start();
    isDrawnRef.current = true;
    draw.advance(elapsed);
    const stage = draw.stage.get();
    if (!wheel || stage === 'over') return;

    const turns = turnsAt(stage, { seconds: draw.seconds(), portfolio });
    wheel.body.rotation.z = -turns * 2 * Math.PI;
    wheel.pointer.rotation.z = pushPointer(wheel.pointer.rotation.z, { turns, pegCount: PEG_COUNT, elapsed });
    const shots = shotsFor({ portfolio, entrance: wheel.entrances[portfolio] }, size.width / size.height);
    placeCamera(camera, shotAt(shots, stage, draw.seconds()));
    invalidate();
  });

  return <primitive object={model} />;
}

function turnsAt(stage: Stage, { seconds, portfolio }: { seconds: number; portfolio: Portfolio }): number {
  const spun = stage === 'entering' ? SPIN_SECONDS : seconds;
  return spinAt(spun, { seat: SEATS.indexOf(portfolio), seatCount: SEATS.length });
}
