import { MathUtils, type PerspectiveCamera, Vector3 } from 'three';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import type { Head } from '@/portfolios/shift24/stride';
import { FRIDGE_WIDTH, SHOP_DEPTH, TILL_X } from './shop/plan';

/** Where the camera is, and what it looks at. */
interface Shot {
  eye: [number, number, number];
  target: [number, number, number];
}

/** In stops from the street. */
const LAST_FRIDGE = PROJECTS_FROM_THE_LATEST.length;
// From the screen to the cushion of Volvic, whole on a phone.
const TILL_WIDTH = 2.7;
const TILL_FRONT = 1.3;
const target = new Vector3();

/**
 * Puts the camera at a place of the visit, in stops from the street: along the fridges, then in front of the till.
 * What it looks at follows the head: the picture goes up and down, and does not turn.
 */
export function placeCamera(camera: PerspectiveCamera, { place, head }: { place: number; head: Head }) {
  const { eye, target: seen } = shotAt(place, framingOf(camera));
  const moved = (at: Shot['eye']) => [at[0] + head.sway, at[1] + head.rise, at[2]] as const;
  camera.position.set(...moved(eye));
  camera.lookAt(target.set(...moved(seen)));
}

/** What a phone held upright or a wide screen needs to see. */
function framingOf(camera: PerspectiveCamera) {
  const slope = Math.tan((camera.fov * Math.PI) / 360);
  // As far as a fridge fits in the width of a phone, without going back into the street.
  const fitting = Math.min(5.9, (1.02 * FRIDGE_WIDTH) / (2 * slope * camera.aspect));
  return camera.aspect < 1
    ? {
        street: { eye: [0.1, 2.1, SHOP_DEPTH + 13.6], target: [0, 4.05, 0] } satisfies Shot,
        fridge: { aside: 0, height: 2.12, distance: fitting },
        till: { x: TILL_X - 0.04, distance: TILL_FRONT + TILL_WIDTH / (2 * slope * camera.aspect) },
      }
    : {
        street: { eye: [0, 2.4, SHOP_DEPTH + 10.5], target: [0, 3.1, 0] } satisfies Shot,
        // Why aside: the story of the product is written on the right.
        fridge: { aside: 0.55, height: 2.15, distance: 5.9 },
        till: { x: TILL_X + 0.5, distance: 5.6 },
      };
}

type Framing = ReturnType<typeof framingOf>;

function shotAt(place: number, framing: Framing): Shot {
  const { street, fridge, till } = framing;
  const { lerp, clamp } = MathUtils;
  if (place < 1) {
    // Why faster for what it looks at: the sign leaves the picture before the camera goes under it.
    const looking = clamp(place * 1.7, 0, 1);
    return {
      eye: [
        lerp(street.eye[0], fridge.aside, place),
        lerp(street.eye[1], fridge.height, place),
        lerp(street.eye[2], fridge.distance, place),
      ],
      target: [fridge.aside * place, lerp(street.target[1], fridge.height, looking), 0],
    };
  }
  const leaving = clamp(place - LAST_FRIDGE, 0, 1);
  const alongTheFridges = (Math.min(place, LAST_FRIDGE) - 1) * FRIDGE_WIDTH + fridge.aside;
  const x = lerp(alongTheFridges, till.x, leaving);
  return {
    eye: [x, lerp(fridge.height, 2.5, leaving), lerp(fridge.distance, till.distance, leaving)],
    target: [x, lerp(fridge.height, 1.75, leaving), lerp(0, 0.6, leaving)],
  };
}
