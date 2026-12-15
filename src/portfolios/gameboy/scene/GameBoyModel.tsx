'use client';

import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { type Camera, MathUtils, type Object3D, PerspectiveCamera, Vector3 } from 'three';
import { type Shot, turnOf } from '@/scene/fitShot';
import { canReachButtons, canTurn, type ConsoleMotion, followVisitor, isAtRest, limitsAt } from '../consoleMotion';
import type { GameBoy, TouchZones } from '../gameBoy';
import { blendAt, canPlayAt, canSeeScreenAt, type Framing, poseAt, shouldInviteToScrollAt } from '../journey';
import Cartridges from './cartridges/Cartridges';
import { useProjectPictures } from './cartridges/useProjectPictures';
import { useWayToPlay } from './cartridges/useWayToPlay';
import { type Framings, framingsIn, LID_ANGLES, placeOf, rotationOf, stepBackFor } from './framings';
import { nodeOf } from './nodes';
import { touchZonesIn } from './touchZones';
import { useConsoleMotion } from './useConsoleMotion';
import { useMountainScreen } from './useMountainScreen';
import { usePressedButtons } from './usePressedButtons';

// Why: the first frame after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;
// Why: they float in front of the camera and fly to the slot, which both have to be in place.
const BEFORE_THE_CARTRIDGES = -1;

interface GameBoyModelProps {
  model: Object3D;
  gameBoy: GameBoy;
}

/** The console and its cartridges, seen, turned and played as the visitor asks. */
export default function GameBoyModel({ model, gameBoy }: GameBoyModelProps) {
  const { visitorRef, motionRef } = useConsoleMotion(gameBoy.buttons);
  const framings = useFramings();
  const pictures = useProjectPictures();
  usePressedButtons(model, gameBoy);
  useMountainScreen(model, gameBoy, { visitorRef, pictures });
  useWayToPlay(gameBoy.cartridges, visitorRef);

  useFrame(({ camera, size, gl, invalidate }, elapsed) => {
    const motion = followVisitor(motionRef.current, visitorRef.current, Math.min(elapsed, LONGEST_FRAME));
    motionRef.current = motion;
    gameBoy.isScreenInSight.set(canSeeScreenAt(motion.scrolled));
    gameBoy.isReadyToPlay.set(canPlayAt(motion.scrolled));
    gameBoy.isInvitingToScroll.set(shouldInviteToScrollAt(motion.scrolled));
    gl.domElement.classList.toggle('cursor-grab', canTurn(motion));

    const shot = shotOf(motion, framings);
    placeCamera(camera, shot);
    moveLid(model, blendAt(poseAt(motion.scrolled), LID_ANGLES));
    model.quaternion.copy(rotationOf(motion.turn, shot.azimuth));
    model.position.copy(placeOf(model.quaternion));
    moveTouchZones(gameBoy, canReachButtons(motion) ? touchZonesIn(model, { camera, ...size }) : null);
    if (!isAtRest(motion, visitorRef.current)) invalidate();
  }, BEFORE_THE_CARTRIDGES);

  return (
    <>
      <primitive object={model} />
      <Cartridges {...{ model, gameBoy, pictures, visitorRef, motionRef }} />
    </>
  );
}

function moveTouchZones({ touchZones }: GameBoy, zones: TouchZones | null) {
  // Why: the controls are laid out again at each change, and the console mostly moves without moving them.
  if (JSON.stringify(zones) !== JSON.stringify(touchZones.get())) touchZones.set(zones);
}

/** Half the height of the view, one unit away from the camera. */
function halfHeightOf(camera: Camera): number {
  if (!(camera instanceof PerspectiveCamera)) throw new Error('The GameBoy is seen by a perspective camera');
  return Math.tan(MathUtils.degToRad(camera.fov / 2));
}

/** Why: fitting the console in the view takes too long to be done again at each frame. */
function useFramings(): Framings {
  const camera = useThree((state) => state.camera);
  const { width, height } = useThree((state) => state.size);
  return useMemo(() => {
    const halfHeight = halfHeightOf(camera);
    return framingsIn((halfHeight * width) / height, halfHeight);
  }, [camera, width, height]);
}

function shotOf({ scrolled, turn }: ConsoleMotion, { inPlace, turned }: Framings): Shot {
  const stepBack = stepBackFor(turn, limitsAt(scrolled));
  const near = shotAt(scrolled, inPlace);
  const far = shotAt(scrolled, turned);
  const blend = (part: keyof Shot) => MathUtils.lerp(near[part], far[part], stepBack);
  return shotWith(blend);
}

function shotAt(scrolled: number, shots: Record<Framing, Shot>): Shot {
  const pose = poseAt(scrolled);
  return shotWith((part) =>
    blendAt(pose, {
      closed: shots.closed[part],
      threeQuarter: shots.threeQuarter[part],
      play: shots.play[part],
      screen: shots.screen[part],
    }),
  );
}

function shotWith(valueOf: (part: keyof Shot) => number): Shot {
  return {
    x: valueOf('x'),
    y: valueOf('y'),
    z: valueOf('z'),
    distance: valueOf('distance'),
    azimuth: valueOf('azimuth'),
    elevation: valueOf('elevation'),
  };
}

function placeCamera(camera: Camera, shot: Shot) {
  const turned = turnOf(shot);
  camera.quaternion.setFromRotationMatrix(turned);
  camera.position
    .set(0, 0, shot.distance)
    .applyMatrix4(turned)
    .add(new Vector3(shot.x, shot.y, shot.z));
}

function moveLid(model: Object3D, angle: number) {
  nodeOf(model, 'Lid').rotation.x = angle;
  // The charm hangs from the lid, whatever its angle.
  nodeOf(model, 'Charm').rotation.x = -angle;
}
