export type Outfit = 'polo' | 'sweatshirt' | 'hoodie' | 't-shirt' | 'overshirt' | 'badged-overshirt';

export type CarriedObject =
  | 'cooler'
  | 'cooler-and-keyboard'
  | 'messenger-bag'
  | 'thick-laptop'
  | 'thick-laptop-with-sticker'
  | 'laptop-and-shoebox'
  | 'thin-laptop'
  | 'microphone'
  | 'stickered-laptop'
  | 'carried-laptop';

/** What the character wears and carries: one piece of paper for each. */
export interface Look {
  head: 'bare' | 'capped';
  outfit: Outfit;
  trousers: 'white' | 'black';
  shoes: 'plain' | 'sneakers';
  object: CarriedObject;
  hasHeadphones?: boolean;
}

/** How an object is held: at the end of the arm, against the body, or in front of the mouth. */
export type Hold = 'hanging' | 'tucked' | 'raised';

/** The floors of the building, from the door where it all starts to that of the visitor. */
export const FLOORS = [
  'maximo',
  'school-42',
  'ada',
  'le-wagon',
  'spash',
  'kicksfolio',
  'olis-lab',
  'lyon-craft',
  'kasten',
  'your-place',
] as const;

export type Floor = (typeof FLOORS)[number];

export function recordOfFloors<Value>(valueOf: (floor: Floor, number: number) => Value): Record<Floor, Value> {
  const entries = FLOORS.map((floor, number) => [floor, valueOf(floor, number)]);
  // Why: Object.fromEntries() forgets which keys it was given, and every floor is there.
  return Object.fromEntries(entries) as Record<Floor, Value>;
}

const STUDENT = { head: 'capped', outfit: 'hoodie', trousers: 'white', shoes: 'plain' } as const;
const MAKER = { head: 'capped', outfit: 't-shirt', trousers: 'black' } as const;
const DEVELOPER = { head: 'capped', outfit: 'overshirt', trousers: 'black', shoes: 'sneakers' } as const;

const LOOKS: Record<Floor, Look> = {
  maximo: { head: 'bare', outfit: 'polo', trousers: 'white', shoes: 'plain', object: 'cooler' },
  'school-42': {
    head: 'capped',
    outfit: 'sweatshirt',
    trousers: 'white',
    shoes: 'plain',
    object: 'cooler-and-keyboard',
  },
  ada: { ...STUDENT, object: 'messenger-bag' },
  'le-wagon': { ...STUDENT, object: 'thick-laptop' },
  spash: { ...MAKER, shoes: 'plain', object: 'thick-laptop-with-sticker', hasHeadphones: true },
  kicksfolio: { ...MAKER, shoes: 'sneakers', object: 'laptop-and-shoebox' },
  'olis-lab': { ...DEVELOPER, object: 'thin-laptop' },
  'lyon-craft': { ...DEVELOPER, outfit: 'badged-overshirt', object: 'microphone' },
  kasten: { ...DEVELOPER, object: 'stickered-laptop' },
  'your-place': { ...DEVELOPER, object: 'carried-laptop' },
};

const HOLDS: Partial<Record<CarriedObject, Hold>> = {
  cooler: 'hanging',
  'cooler-and-keyboard': 'hanging',
  'messenger-bag': 'hanging',
  'carried-laptop': 'hanging',
  microphone: 'raised',
};

export function lookOn(floor: Floor): Look {
  return LOOKS[floor];
}

export function holdOf(object: CarriedObject): Hold {
  return HOLDS[object] ?? 'tucked';
}
