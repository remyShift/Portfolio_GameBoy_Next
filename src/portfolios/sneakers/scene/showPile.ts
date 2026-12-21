import { Color, Euler, MathUtils, type PerspectiveCamera, Quaternion, Vector3 } from 'three';
import type { MovingPile } from '../fall';
import { studioColourAt } from '../looks';
import type { Stages } from '../opening';
import { BOX_HEIGHT, PILE } from '../pile';
import { closestStopTo, STOPS } from '../stops';
import type { DrawnBox, PileBox } from './box';
import { easeInOut } from './easing';
import type { Motion } from './motion';
import type { PileObjects } from './pileObjects';
import type { Covered } from '../controls/useCovering';
import { placeCamera, type Screen } from './shots';
import { showOpenBox } from './showOpenBox';
import { type Framing, halfHeightAtTheWalls } from './studio';

/** From the top of the pile: not quite one above the other, as a pile made by hand. */
const OFFSETS = [0.1, -0.13, 0.12, -0.09, 0.03];
const WALL_OPACITY = 0.42;
// Of the wall of an open box, which stands alone.
const OPEN_WALL = 0.9;
// How fast the studio takes its new colour.
const COLOURING = 4.2;
const GAUGE = STOPS.indexOf('gauge');

/** A box out of the pile. */
export interface Out {
  index: number;
  stages: Stages;
  isPutBack: boolean;
  /** The part of the screen that its story covers, at the bottom of a phone. */
  covered: number;
}

interface Moment {
  motion: Motion;
  pile: MovingPile;
  out: Out | null;
  screen: Screen;
  covered: Covered;
  /** In pixels. */
  size: { width: number; height: number };
  elapsed: number;
  /** Seconds since the scene began, for what moves by itself. */
  time: number;
}

/** Puts everything where the motion says, and the camera on it. Returns where the camera looks around the pile, and
 * whether something still has to change. */
export function showPile(objects: PileObjects, camera: PerspectiveCamera, moment: Moment) {
  const { motion, screen, size, out, covered } = moment;
  const aside = easeInOut(out?.stages.aside ?? 0);
  const shot = placeCamera(camera, { place: motion.place, screen, arrival: motion.arrival, opened: aside, covered });
  const { width, height } = size;
  camera.setViewOffset(width, height, -shot.aside[0] * width, shot.aside[1] * height, width, height);
  camera.updateMatrixWorld();
  objects.studio.backdrop.position.copy(camera.position);
  objects.lights.follow(shot.target.clone().addScaledVector(shot.truck, 0.5));
  objects.gauge.measure(motion.measured);
  objects.boxes.forEach((box, index) => {
    placeBox(box, { motion, pile: moment.pile, index });
    if (index === out?.index) showOpenBox(box, camera, { motion, out, screen, time: moment.time });
    else box.open(SHUT);
  });
  if (out) objects.things[PILE[out.index]!].tick(moment.time);
  const isColouring = colourStudio(objects, moment);
  const isFading = showWalls(objects, camera, { ...moment, aside });
  return { azimuth: shot.azimuth, isChanging: isColouring || isFading };
}

const SHUT = { lid: 0, tissue: 0, rise: 0 };
const turning = new Euler();
const turned = new Quaternion();
const facing = new Vector3();

function placeBox({ root }: PileBox, { motion, pile, index }: { motion: Motion; pile: MovingPile; index: number }) {
  const { height = 0, squash = 0, tilt = 0 } = pile[index] ?? {};
  const { focus = 0, yaw = 0, hover = 0 } = motion.poses[index] ?? {};
  // The higher the box, the more it leans against the way the visit goes.
  const lean = motion.lean * -0.012 * (height / BOX_HEIGHT);
  facing.set(Math.sin(yaw), 0, Math.cos(yaw));
  root.position.set((OFFSETS[index] ?? 0) + lean * 1.2, height, 0).addScaledVector(facing, focus * 0.42 + hover * 0.14);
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

/** The colour of the box in view, or of the one that is out. */
function colourStudio({ studio }: PileObjects, { motion, out, elapsed }: Moment): boolean {
  colour.set(studioColourAt(out ? PILE[out.index]! : closestStopTo(motion.place)));
  studio.colour.lerp(colour, 1 - Math.exp(-elapsed * COLOURING));
  const { r, g, b } = studio.colour;
  const isThere = Math.abs(r - colour.r) + Math.abs(g - colour.g) + Math.abs(b - colour.b) < 0.002;
  if (isThere) studio.colour.copy(colour);
  return !isThere;
}

/** On a wide screen, the logo of the box in view, far behind it. On any screen, the one of the box that is out. */
function showWalls(
  { walls }: PileObjects,
  camera: PerspectiveCamera,
  { motion, screen, elapsed, out, aside }: Moment & { aside: number },
): boolean {
  const isUpright = screen === 'upright';
  return walls
    .map(({ fade }, index) => {
      if (out) {
        const framing: Framing = {
          x: 0,
          y: isUpright ? halfHeightAtTheWalls(camera) / 2 : 0,
          share: isUpright ? 0.94 : MathUtils.lerp(0.9, 0.56, aside),
        };
        return fade(camera, { opacity: index === out.index ? OPEN_WALL * WALL_OPACITY : 0, framing, elapsed });
      }
      const away = index + 1 - motion.place;
      const opacity = isUpright ? 0 : MathUtils.clamp(1 - Math.abs(away) * 1.6, 0, 1) * WALL_OPACITY;
      return fade(camera, { opacity, framing: { x: away * 4, y: 1.2, share: 0.9 }, elapsed });
    })
    .some(Boolean);
}
