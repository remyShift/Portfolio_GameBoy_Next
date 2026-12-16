import { MathUtils, type PerspectiveCamera, Vector3 } from 'three';
import { fitShot, type Reach, type Shot, turnOf } from '@/scene/fitShot';
import { floorAt } from '../character';
import { FLOORS } from '../looks';
import { STOREY } from '../plan';

// From the right, to see into the rooms, and a little from above, to see the ground of the landings.
const ANGLES = { azimuth: 0.16, elevation: 0.09 };

interface Frame {
  left: number;
  right: number;
  bottom: number;
  top: number;
}

/** The whole width of the building, when the screen is wide enough to show it. */
const WHOLE_FLOOR: Frame = { left: -400, right: 1130, bottom: -70, top: 770 };
/** The door, its bell, the character and the stairs they come from. */
const LANDING: Frame = { left: -215, right: 575, bottom: -60, top: 740 };
const STAIRS: Frame = { left: 330, right: 1110, bottom: -60, top: 740 };
/** The door and the character, once it is open, with what they carry on their right. */
const DOORWAY: Frame = { left: -190, right: 535, bottom: -50, top: 725 };
/** The same without the plate, for a screen where the words of the door leave little room over them. */
const TIGHT_DOORWAY: Frame = { ...DOORWAY, bottom: -15, top: 605 };
// How much further the camera may stand for the plate to be in view.
const WORTH_THE_PLATE = 1.15;
// A screen this much wider than needed for the landing shows the whole floor instead.
const WIDE_SCREEN = 1.1;

/** The shots of a floor, from the ground of that floor. */
export interface Shots {
  landing: Shot;
  stairs: Shot;
  doorway: Shot;
  /** In front of the last door, over its words and the address. */
  invitation: Shot;
}

/** The parts of the screen that the title and the controls cover, from 0 to 1. */
export interface Covered {
  top: number;
  bottom: number;
  side: number;
  /** What the words of a door cover, over what is at the bottom. */
  words: number;
  /** The same at the last door, where the address comes with them. */
  invitation: number;
}

interface Lens {
  fov: number;
  aspect: number;
}

export function shotsIn({ fov, aspect }: Lens, covered: Covered): Shots {
  const half = Math.tan(MathUtils.degToRad(fov / 2));
  const reachOver = (bottom: number): Reach => ({
    top: half * (1 - 2 * covered.top),
    bottom: half * (1 - 2 * bottom),
    side: half * aspect * (1 - covered.side),
  });
  const shotOf = ({ left, right, bottom, top }: Frame, reach = reachOver(covered.bottom)) =>
    fitShot(
      [left, right].flatMap((x) => [bottom, top].map((y) => new Vector3(x, y, 120))),
      ANGLES,
      reach,
    );

  const doorwayOver = (words: number) => {
    const reach = reachOver(covered.bottom + words);
    const [whole, tight] = [shotOf(DOORWAY, reach), shotOf(TIGHT_DOORWAY, reach)];
    return words > 0 && whole.distance > tight.distance * WORTH_THE_PLATE ? tight : whole;
  };

  const isWide = aspect > WIDE_SCREEN;
  return {
    landing: shotOf(isWide ? WHOLE_FLOOR : LANDING),
    stairs: shotOf(isWide ? WHOLE_FLOOR : STAIRS),
    doorway: doorwayOver(covered.words),
    invitation: doorwayOver(covered.invitation),
  };
}

/** Follows the character up the building, and comes closer to a door that has something to say. */
export function placeCamera(camera: PerspectiveCamera, shots: Shots, view: { position: number; closeness: number }) {
  const floor = Math.floor(view.position);
  const isAtTheLastDoor = floorAt(view.position) === FLOORS.at(-1);
  const climbed = view.position - floor;
  const shot = blend(
    blend(shots.landing, shots.stairs, Math.sin(climbed * Math.PI) ** 2),
    isAtTheLastDoor ? shots.invitation : shots.doorway,
    ease(view.closeness),
  );
  const turned = turnOf(ANGLES);

  camera.quaternion.setFromRotationMatrix(turned);
  camera.position
    .set(0, 0, shot.distance)
    .applyMatrix4(turned)
    .add(new Vector3(shot.x, shot.y + (floor + ease(climbed)) * STOREY, shot.z));
}

function blend(from: Shot, to: Shot, share: number): Shot {
  const between = (start: number, end: number) => MathUtils.lerp(start, end, share);
  return {
    ...from,
    x: between(from.x, to.x),
    y: between(from.y, to.y),
    z: between(from.z, to.z),
    distance: between(from.distance, to.distance),
  };
}

function ease(share: number): number {
  return MathUtils.smoothstep(share, 0, 1);
}
