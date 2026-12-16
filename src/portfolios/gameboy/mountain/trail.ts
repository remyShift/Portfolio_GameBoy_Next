import type { Direction } from '../buttons';

/** The mountain from top to bottom: what comes next, where the visitor starts, then the career, the latest step first. */
export const TRAIL = [
  'summit',
  'camp',
  'kasten',
  'talk',
  'e-commerce',
  'kicksfolio',
  'spash',
  'le-wagon',
  'ada',
  'second-piscine',
  'first-piscine',
  'maximo',
] as const;

export type Stop = (typeof TRAIL)[number];
export type CareerStep = Exclude<Stop, 'summit' | 'camp'>;
export const CAREER_STEPS: readonly CareerStep[] = TRAIL.filter((stop) => stop !== 'summit' && stop !== 'camp');
/** The tent and the radio stand on each side of the camp. */
export type Place = Stop | 'tent' | 'radio';

const BESIDE_THE_CAMP: Partial<Record<Place, Partial<Record<Direction, Place>>>> = {
  camp: { left: 'tent', right: 'radio' },
  tent: { right: 'camp' },
  radio: { left: 'camp' },
};

export function placeAfter(place: Place, direction: Direction): Place {
  if (direction === 'left' || direction === 'right') return BESIDE_THE_CAMP[place]?.[direction] ?? place;
  const next = TRAIL.indexOf(stopOf(place)) + (direction === 'down' ? 1 : -1);
  return TRAIL[next] ?? place;
}

/** The place itself, or the camp for what stands beside it. */
export function stopOf(place: Place): Stop {
  return place === 'tent' || place === 'radio' ? 'camp' : place;
}
