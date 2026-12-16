import type { Pose } from '../character';
import { type CarriedObject, holdOf, type Look, type Outfit } from '../looks';
import {
  BADGED_OVERSHIRT_BODY,
  HOODIE_BODY,
  OVERSHIRT_BODY,
  POLO_BODY,
  SWEATSHIRT_BODY,
  TSHIRT_BODY,
} from './drawing/bodies';
import { BARE_HEAD, CAPPED_HEAD } from './drawing/heads';
import { HEADPHONES } from './drawing/headphones';
import { legsIn, longSleeves, PLAIN_SHOE, shortSleeves, type Sleeves, SNEAKER } from './drawing/limbs';
import { INK, type Mark, PAPER, ACCENT } from './drawing/marks';
import {
  CARRIED_LAPTOP,
  COOLER,
  COOLER_WITH_KEYBOARD,
  LAPTOP_AND_SHOEBOX,
  MESSENGER_BAG,
  MICROPHONE,
  STICKERED_LAPTOP,
  THICK_LAPTOP,
  THICK_LAPTOP_WITH_STICKER,
  THIN_LAPTOP,
} from './drawing/objects';

interface Garment {
  body: Mark[];
  sleeves: Sleeves;
}

const OVERSHIRT_SLEEVES = longSleeves(ACCENT);
const HEADS: Record<Look['head'], Mark[]> = { bare: BARE_HEAD, capped: CAPPED_HEAD };
const GARMENTS: Record<Outfit, Garment> = {
  polo: { body: POLO_BODY, sleeves: shortSleeves(ACCENT) },
  sweatshirt: { body: SWEATSHIRT_BODY, sleeves: longSleeves(PAPER) },
  hoodie: { body: HOODIE_BODY, sleeves: longSleeves(INK) },
  't-shirt': { body: TSHIRT_BODY, sleeves: shortSleeves(PAPER) },
  overshirt: { body: OVERSHIRT_BODY, sleeves: OVERSHIRT_SLEEVES },
  'badged-overshirt': { body: BADGED_OVERSHIRT_BODY, sleeves: OVERSHIRT_SLEEVES },
};
const OBJECTS: Record<CarriedObject, Mark[]> = {
  cooler: COOLER,
  'cooler-and-keyboard': COOLER_WITH_KEYBOARD,
  'messenger-bag': MESSENGER_BAG,
  'thick-laptop': THICK_LAPTOP,
  'thick-laptop-with-sticker': THICK_LAPTOP_WITH_STICKER,
  'laptop-and-shoebox': LAPTOP_AND_SHOEBOX,
  'thin-laptop': THIN_LAPTOP,
  microphone: MICROPHONE,
  'stickered-laptop': STICKERED_LAPTOP,
  'carried-laptop': CARRIED_LAPTOP,
};

const LEGS = {
  white: { plain: legsIn(PAPER, PLAIN_SHOE), sneakers: legsIn(PAPER, SNEAKER) },
  black: { plain: legsIn(INK, PLAIN_SHOE), sneakers: legsIn(INK, SNEAKER) },
};

/** The sheets of paper, from the furthest to the closest to the visitor. */
export const LAYERS = ['farArm', 'trailingLeg', 'leadingLeg', 'body', 'neck', 'head', 'object', 'nearArm'] as const;
export type Layer = (typeof LAYERS)[number];

/** The drawings that make a look in a pose. Each one is the same array every time, so that it is cut only once. */
export function dress({ head, outfit, trousers, shoes, object, hasHeadphones }: Look, pose: Pose) {
  const { body, sleeves } = GARMENTS[outfit];
  const isRinging = pose === 'ringing';
  const legs = LEGS[trousers][shoes][isRinging ? 'standing' : pose];
  return {
    farArm: isRinging ? sleeves.far.ringing : sleeves.far.hanging,
    trailingLeg: legs.trailing,
    leadingLeg: legs.leading,
    body,
    neck: hasHeadphones ? HEADPHONES : null,
    head: HEADS[head],
    object: OBJECTS[object],
    nearArm: sleeves.near[holdOf(object)],
  } satisfies Record<Layer, Mark[] | null>;
}

/** Whether the cooler is there, with what is written on it. */
export function showsFrozenFood({ object }: Look): boolean {
  return object === 'cooler' || object === 'cooler-and-keyboard';
}
