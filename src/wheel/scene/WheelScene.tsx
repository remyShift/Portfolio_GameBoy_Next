'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { extend, type RootState, useFrame, useThree } from '@react-three/fiber';
import {
  Color,
  DirectionalLight,
  Euler,
  Mesh,
  type Object3D,
  PlaneGeometry,
  ShadowMaterial,
  type Texture,
} from 'three';
import SceneCanvas from '@/scene/SceneCanvas';
import { useModel } from '@/scene/useModel';
import { useReflections } from '@/scene/useReflections';
import { type Draw, SEATS } from '../draw';
import { pegCountFor } from '../seats';
import { assembleWheel, type Wheel as AssembledWheel } from './assembleWheel';
import { type Moment, momentAfter, STARTING_MOMENT } from './moment';
import { createGoldStudio, createLightRoom } from './rooms';
import { FIELD_OF_VIEW, placeCamera, shotAt, shotsFor, viewOf } from './shots';
import { useHand } from './useHand';

extend({ DirectionalLight, Mesh, PlaneGeometry, ShadowMaterial });

export const WHEEL_MODEL = '/models/wheel.glb';

const SCENE_OPTIONS = {
  camera: { fov: FIELD_OF_VIEW, near: 0.2, far: 90 },
  // The background is the one of the page, for the last image of the wheel to be whole.
  scene: { background: new Color('#d9d6d1'), environmentIntensity: 0.55, environmentRotation: new Euler(0, 0.85, 0) },
  // Why: the softer ones compare depths in a way that Safari gets wrong, seen in the
  // simulator of an iPhone: all the ground turns dark.
  shadows: 'basic' as const,
};
const PEG_COUNT = pegCountFor(SEATS.length);
const GROUND = -5.06;

interface WheelSceneProps {
  draw: Draw;
  /** The camera is in a portfolio of another page. Given what it sees then, as the address of an image. */
  onLeave: (view: string) => void;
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

function TurningWheel({ model, gold, draw, onLeave }: WheelProps & { gold: Texture }) {
  const wheelRef = useRef<AssembledWheel>(null);
  const momentRef = useRef<Moment>(STARTING_MOMENT);
  const isDrawnRef = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  useHand(draw);

  useLayoutEffect(() => {
    const wheel = assembleWheel(model, SEATS, gold);
    wheelRef.current = wheel;
    return wheel.dispose;
  }, [model, gold]);

  useEffect(() => draw.stage.subscribe(invalidate), [draw, invalidate]);

  useFrame((scene, elapsed) => {
    const wheel = wheelRef.current;
    if (!wheel || draw.stage.get() === 'over') return;

    // Why: the first drawing takes the longest. The visitor can turn the wheel from the next one on.
    if (isDrawnRef.current) draw.show();
    isDrawnRef.current = true;
    const moment = momentAfter(momentRef.current, draw, { elapsed, pegCount: PEG_COUNT });
    momentRef.current = moment;
    wheel.body.rotation.z = -moment.turns * 2 * Math.PI;
    wheel.pointer.rotation.z = moment.pointer;
    aimCamera(scene, { wheel, draw, moment });

    if (moment.stage === 'leaving') onLeave(pictureOf(scene));
    else if (moment.stage === 'waiting' || !moment.isAtRest) scene.invalidate();
  });

  return <primitive object={model} />;
}

function aimCamera(
  { camera, size }: RootState,
  { wheel, draw, moment }: { wheel: AssembledWheel; draw: Draw; moment: Moment },
) {
  const portfolio = draw.portfolio.get();
  const shots = shotsFor({ portfolio, entrance: wheel.entrances[portfolio] }, viewOf(size));
  placeCamera(camera, shotAt(shots, moment));
}

/** What the camera sees. Why drawn here: a browser throws a drawing away as soon as it has shown it. */
function pictureOf({ gl, scene, camera }: RootState): string {
  gl.render(scene, camera);
  return gl.domElement.toDataURL('image/jpeg', 0.8);
}
