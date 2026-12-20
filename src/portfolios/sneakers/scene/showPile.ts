import { Color, Euler, MathUtils, type PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { studioColourAt } from '../looks';
import { BOX_HEIGHT } from '../pile';
import { closestStopTo, STOPS } from '../stops';
import type { DrawnBox } from './box';
import type { Motion } from './motion';
import type { PileObjects } from './pileObjects';
import { placeCamera, type Screen } from './shots';

/** From the top of the pile: not quite one above the other, as a pile made by hand. */
const OFFSETS = [0.1, -0.13, 0.12, -0.09, 0.03];
const WALL_OPACITY = 0.42;
// How fast the studio takes its new colour.
const COLOURING = 4.2;
const GAUGE = STOPS.indexOf('gauge');

interface Moment {
  motion: Motion;
  screen: Screen;
  /** In pixels. */
  size: { width: number; height: number };
  elapsed: number;
}

/** Puts everything where the motion says, and the camera on it. Returns where the camera looks around the pile, and
 * whether something still has to change. */
export function showPile(objects: PileObjects, camera: PerspectiveCamera, moment: Moment) {
  const { motion, screen, size } = moment;
  const { target, aside, azimuth } = placeCamera(camera, { place: motion.place, screen, arrival: motion.arrival });
  const { width, height } = size;
  camera.setViewOffset(width, height, -aside[0] * width, aside[1] * height, width, height);
  camera.updateMatrixWorld();
  objects.studio.backdrop.position.copy(camera.position);
  objects.lights.follow(target);
  objects.boxes.forEach((box, index) => placeBox(box, { motion, index }));
  const isColouring = colourStudio(objects, moment);
  const isFading = showWalls(objects, camera, moment);
  return { azimuth, isChanging: isColouring || isFading };
}

const turning = new Euler();
const turned = new Quaternion();
const facing = new Vector3();

function placeBox({ root }: DrawnBox, { motion, index }: { motion: Motion; index: number }) {
  const { height = 0, squash = 0, tilt = 0 } = motion.fall[index] ?? {};
  const { focus = 0, yaw = 0 } = motion.poses[index] ?? {};
  // The higher the box, the more it leans against the way the visit goes.
  const lean = motion.lean * -0.012 * (height / BOX_HEIGHT);
  facing.set(Math.sin(yaw), 0, Math.cos(yaw));
  root.position.set((OFFSETS[index] ?? 0) + lean * 1.2, height, 0).addScaledVector(facing, focus * 0.42);
  root.quaternion.copy(turned.setFromEuler(turning.set(tilt * 0.4, yaw, tilt + lean * 0.25)));
  root.scale.set(1 + squash * 0.3, 1 - squash, 1 + squash * 0.3);
}

/** The box of the visitor comes out of the floor as the visit goes past the pile. */
export function showEmptyBox(
  box: DrawnBox,
  { place, prefersLessMotion }: { place: number; prefersLessMotion: boolean },
) {
  const { root } = box;
  const growth = prefersLessMotion ? 1 : MathUtils.smoothstep(place, GAUGE - 0.5, GAUGE + 0.5);
  root.visible = growth > 0.01;
  root.scale.setScalar(Math.max(0.001, growth));
}

const colour = new Color();

function colourStudio({ studio }: PileObjects, { motion, elapsed }: Moment): boolean {
  colour.set(studioColourAt(closestStopTo(motion.place)));
  studio.colour.lerp(colour, 1 - Math.exp(-elapsed * COLOURING));
  const { r, g, b } = studio.colour;
  const isThere = Math.abs(r - colour.r) + Math.abs(g - colour.g) + Math.abs(b - colour.b) < 0.002;
  if (isThere) studio.colour.copy(colour);
  return !isThere;
}

/** On a wide screen, the logo of the box in view, far behind it. */
function showWalls({ walls }: PileObjects, camera: PerspectiveCamera, { motion, screen, elapsed }: Moment): boolean {
  return walls
    .map(({ fade }, index) => {
      const aside = index + 1 - motion.place;
      const opacity = screen === 'upright' ? 0 : MathUtils.clamp(1 - Math.abs(aside) * 1.6, 0, 1) * WALL_OPACITY;
      return fade(camera, { opacity, aside, elapsed });
    })
    .some(Boolean);
}
