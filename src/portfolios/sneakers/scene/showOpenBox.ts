import { Euler, MathUtils, type PerspectiveCamera, Quaternion, Vector3 } from 'three';
import type { PileBox } from './box';
import { BOX_DEPTH } from './boxShape';
import { easeInOut, overshoot } from './easing';
import type { Motion } from './motion';
import type { Screen } from './shots';
import type { Out } from './showPile';

// How far in front of the camera an open box stands, and how much of the height of the screen it takes.
const IN_FRONT = 8.6;
const SCREEN_HEIGHTS = { upright: 11.6, lying: 12.4 };
// Under the middle of the screen, as a part of what it takes: its object rises into the middle.
const BELOW = { upright: -2.5, lying: -2.15 };
// How far beyond the pile it slides before it comes to the camera.
const SLIDE = BOX_DEPTH + 0.5;
const HOP = 0.25;
// Seen a little from above and from its left, and swaying slowly.
const SEEN = { from: 0.46, side: -0.42, sway: 0.03 };

const facing = new Vector3();
const inFront = new Vector3();
const turning = new Euler();
const towardsTheCamera = new Quaternion();

interface Opening {
  motion: Motion;
  out: Out;
  screen: Screen;
  time: number;
}

/** Slides the box out of the pile, brings it in front of the camera and opens it. Called after the pile is placed. */
export function showOpenBox(box: PileBox, camera: PerspectiveCamera, { motion, out, screen, time }: Opening) {
  const { root } = box;
  const { stages, isPutBack, index, covered } = out;
  const [slide, forward] = [easeInOut(stages.slide), easeInOut(stages.forward)];
  const fullHeight = screen === 'upright' ? SCREEN_HEIGHTS.upright / (1 - covered) : SCREEN_HEIGHTS.lying;
  const scale = IN_FRONT / fullHeight;
  const yaw = motion.poses[index]?.yaw ?? 0;
  root.position.addScaledVector(facing.set(Math.sin(yaw), 0, Math.cos(yaw)), slide * SLIDE);
  inFront.set(0, BELOW[screen] * scale, -IN_FRONT).applyMatrix4(camera.matrixWorld);
  root.position.lerp(inFront, forward);
  root.position.y += Math.sin(forward * Math.PI) * HOP;
  const turn = motion.objectTurn;
  turning.set(SEEN.from, SEEN.side + turn * 0.22 + Math.sin(time * 0.5) * SEEN.sway, 0);
  root.quaternion.slerp(towardsTheCamera.setFromEuler(turning).premultiply(camera.quaternion), forward);
  root.scale.multiplyScalar(MathUtils.lerp(1, scale, forward));
  // Why: the object springs up as it comes out, and sinks back quietly.
  const rise = isPutBack ? easeInOut(stages.rise) : overshoot(stages.rise);
  box.open({ lid: easeInOut(stages.lid), tissue: easeInOut(stages.tissue), rise });
  box.holder.rotation.set(-0.12, 0.42 + turn + Math.sin(time * 0.7) * 0.16, 0);
}
