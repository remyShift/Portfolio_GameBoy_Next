import { type Camera, MathUtils, Vector3 } from 'three';
import { type Shot, turnOf } from '@/scene/fitShot';
import { ENTRY_SECONDS } from '../stages';
import type { PortfolioOnTheWheel } from '@/lib/portfolioChoice';
import type { Entrance } from './assembleWheel';

export const FIELD_OF_VIEW = 25;

const HALF_HEIGHT = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
// What has to be in view, with some air: the wheel itself on a small screen, and its stand when there is room for it.
const HALF_WHEEL = { width: 3.47, height: 4.1 };
const TOP = 4.35;
const MIDDLE_WITH_THE_STAND = -0.5;
// From the top to the bottom of the stand, as the camera sees it.
const WHOLE_HEIGHT = 9.7;

interface LastView {
  /** What has to be in view, around the entrance. */
  width: number;
  height: number;
  /** Where the entrance is on the screen, from its left and from its top. */
  at: [number, number];
}

/** What the camera sees when the wheel fades: as close as can be to the first image of the portfolio behind it. */
const LAST_VIEWS: Record<PortfolioOnTheWheel, LastView> = {
  gameboy: { width: 0.5, height: 0.42, at: [0.5, 0.5] },
  'door-to-door': { width: 0.585, height: 0.84, at: [0.29, 0.47] },
  // The three boxes about where the pile falls into place on a phone.
  sneakers: { width: 1.5, height: 2.4, at: [0.54, 0.34] },
  // The sign and the pavement where the page draws them on a phone.
  shift24: { width: 0.9, height: 1.5, at: [0.5, 0.575] },
};

// The buttons, in pixels. On a phone that lies down they are beside the wheel: the style sheet puts them there.
const BUTTONS_HEIGHT = 208;
const BUTTONS_WIDTH = 0.4;
const HEIGHT_OF_A_PHONE_LYING_DOWN = 512;
// The words under the wheel. On a wide screen they are beside its stand, which goes down among the buttons.
const WORDS_HEIGHT = 116;
const ROOM_BESIDE_THE_STAND = 5 / 4;

interface View {
  /** Its width over its height. */
  proportions: number;
  /** The parts of it that the buttons cover. */
  covered: { bottom: number; right: number };
  /** The part that the words cover, when the stand has to stay over them. */
  words: number;
}

export function viewOf({ width, height }: { width: number; height: number }): View {
  const isPhoneLyingDown = width > height && height < HEIGHT_OF_A_PHONE_LYING_DOWN;
  const proportions = width / height;
  const areWordsUnderTheWheel = !isPhoneLyingDown && proportions < ROOM_BESIDE_THE_STAND;
  return {
    proportions,
    words: areWordsUnderTheWheel ? WORDS_HEIGHT / height : 0,
    covered: isPhoneLyingDown ? { bottom: 0, right: BUTTONS_WIDTH } : { bottom: BUTTONS_HEIGHT / height, right: 0 },
  };
}

const FROM_THE_LEFT = { azimuth: -0.162, elevation: 0.2 };
const WINNER: Shot = { x: 0.04, y: 2.6, z: 0, distance: 9.9, azimuth: -0.164, elevation: 0.067 };

interface Shots {
  wheel: Shot;
  winner: Shot;
  entrance: Shot;
}

interface Destination {
  portfolio: PortfolioOnTheWheel;
  entrance: Entrance;
}

/** Where the camera stands to see the wheel, the one that it gives, or the way into it. */
export function shotsFor({ portfolio, entrance }: Destination, view: View): Shots {
  const { proportions } = view;
  const { place, facing } = entrance;
  const { width, height, at } = LAST_VIEWS[portfolio];
  const viewHeight = Math.max(height, width / proportions);
  return {
    wheel: wheelShot(view),
    winner: besideTheButtons(WINNER, view),
    entrance: {
      x: place.x + (0.5 - at[0]) * viewHeight * proportions,
      y: place.y + (at[1] - 0.5) * viewHeight,
      z: place.z,
      distance: viewHeight / 2 / HALF_HEIGHT,
      azimuth: Math.atan2(facing.x, facing.z),
      elevation: Math.asin(facing.y),
    },
  };
}

/** As close as can be to the whole wheel, without its stand on the words. */
export function wheelShot(view: View): Shot {
  const { proportions, covered, words } = view;
  const [high, wide] = [1 - covered.bottom, (1 - covered.right) * proportions];
  const halfWhole = words ? WHOLE_HEIGHT / 2 / (1 - words) : 0;
  const halfView = Math.max(HALF_WHEEL.height / high, HALF_WHEEL.width / wide, halfWhole);
  const middle = Math.max(TOP - halfView * high, MIDDLE_WITH_THE_STAND);
  return besideTheButtons({ x: 0.05, y: middle, z: 0, distance: halfView / HALF_HEIGHT, ...FROM_THE_LEFT }, view);
}

/** The same shot, with what it looks at in the middle of what the buttons leave. */
function besideTheButtons(shot: Shot, { proportions, covered }: View): Shot {
  const halfView = shot.distance * HALF_HEIGHT;
  return { ...shot, x: shot.x + covered.right * halfView * proportions, y: shot.y - covered.bottom * halfView };
}

interface Moment {
  /** How close the camera is to the one at the top, from 0 to 1. */
  closeness: number;
  /** Since the beginning of the way in. */
  entering: number;
}

/** From the whole wheel to the one at the top, then through its entrance. */
export function shotAt({ wheel, winner, entrance }: Shots, { closeness, entering }: Moment): Shot {
  const before = blend(wheel, winner, 0.5 * easeBetween(0, 1, closeness));
  return blend(before, entrance, easeBetween(0.15, ENTRY_SECONDS, entering));
}

export function placeCamera(camera: Camera, shot: Shot) {
  const turned = turnOf(shot);
  camera.quaternion.setFromRotationMatrix(turned);
  camera.position
    .set(0, 0, shot.distance)
    .applyMatrix4(turned)
    .add(new Vector3(shot.x, shot.y, shot.z));
}

function easeBetween(start: number, end: number, seconds: number): number {
  return MathUtils.smoothstep(seconds, start, end);
}

function blend(from: Shot, to: Shot, part: number): Shot {
  // Why: closing in by the same share of what is left at each moment is what looks like a steady pace.
  const distance = from.distance * (to.distance / from.distance) ** part;
  // Why: what the camera aims at would slip out of view if it did not move at that pace too.
  const covered = (from.distance - distance) / (from.distance - to.distance);
  return {
    x: MathUtils.lerp(from.x, to.x, covered),
    y: MathUtils.lerp(from.y, to.y, covered),
    z: MathUtils.lerp(from.z, to.z, covered),
    distance,
    azimuth: MathUtils.lerp(from.azimuth, to.azimuth, part),
    elevation: MathUtils.lerp(from.elevation, to.elevation, part),
  };
}
