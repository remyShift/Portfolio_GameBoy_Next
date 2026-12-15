'use client';

import { useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Camera, MathUtils, type Object3D, PerspectiveCamera, Vector3 } from 'three';
import { type Shot, turnOf } from '@/scene/fitShot';
import { canReachButtons, canTurn, followVisitor, isAtRest } from '../consoleMotion';
import type { GameBoy, TouchZones } from '../gameBoy';
import { blendAt, canPlayAt, canSeeScreenAt, type Framing, poseAt, shouldInviteToScrollAt } from '../journey';
import { LID_ANGLES, rotationOf, shotsIn } from './framings';
import { nodeOf } from './nodes';
import { touchZonesIn } from './touchZones';
import { useConsoleMotion } from './useConsoleMotion';
import { useMountainScreen } from './useMountainScreen';
import { usePressedButtons } from './usePressedButtons';

// Why: the first frame after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;

interface GameBoyModelProps {
  model: Object3D;
  gameBoy: GameBoy;
}

/** The console, with the cartridge in its slot, seen, turned and played as the visitor asks. */
export default function GameBoyModel({ model, gameBoy }: GameBoyModelProps) {
  const { visitorRef, motionRef } = useConsoleMotion(gameBoy.buttons);
  usePressedButtons(model, gameBoy);
  useMountainScreen(model, gameBoy, visitorRef);

  useLayoutEffect(() => {
    const cartridge = nodeOf(model, 'Cartridge');
    cartridge.position.set(0, 0, 0);
    nodeOf(model, 'Cartridge_Slot').add(cartridge);
  }, [model]);

  useFrame(({ camera, size, gl, invalidate }, elapsed) => {
    const motion = followVisitor(motionRef.current, visitorRef.current, Math.min(elapsed, LONGEST_FRAME));
    motionRef.current = motion;
    gameBoy.isScreenInSight.set(canSeeScreenAt(motion.scrolled));
    gameBoy.isReadyToPlay.set(canPlayAt(motion.scrolled));
    gameBoy.isInvitingToScroll.set(shouldInviteToScrollAt(motion.scrolled));
    gl.domElement.classList.toggle('cursor-grab', canTurn(motion));

    const halfHeight = halfHeightOf(camera);
    const shot = shotAt(motion.scrolled, shotsIn((halfHeight * size.width) / size.height, halfHeight, motion.turn));
    placeCamera(camera, shot);
    moveLid(model, blendAt(poseAt(motion.scrolled), LID_ANGLES));
    model.quaternion.copy(rotationOf(motion.turn, shot.azimuth));
    moveTouchZones(
      gameBoy,
      canReachButtons(motion) ? touchZonesIn(model, { camera, ...size, elevation: shot.elevation }) : null,
    );
    if (!isAtRest(motion, visitorRef.current)) invalidate();
  });

  return <primitive object={model} />;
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

function shotAt(scrolled: number, shots: Record<Framing, Shot>): Shot {
  const pose = poseAt(scrolled);
  const blend = (part: keyof Shot) =>
    blendAt(pose, {
      closed: shots.closed[part],
      threeQuarter: shots.threeQuarter[part],
      play: shots.play[part],
      screen: shots.screen[part],
    });

  return {
    x: blend('x'),
    y: blend('y'),
    z: blend('z'),
    distance: blend('distance'),
    azimuth: blend('azimuth'),
    elevation: blend('elevation'),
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
