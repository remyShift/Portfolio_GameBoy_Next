import { type Place, stopOf, TRAIL } from './trail';

/** Where the climber is drawn, on the way to the place the visitor chose. */
export interface Climber {
  /** In stops of the trail, from the summit down: 2.5 is halfway between the third and the fourth. */
  along: number;
  /** From the tent at -1 to the radio at 1. The trail itself is at 0. */
  aside: number;
}

const STOPS_PER_SECOND = 2.4;
const ASIDE_PER_SECOND = 4;

export function climberAt(place: Place): Climber {
  return { along: TRAIL.indexOf(stopOf(place)), aside: Number(place === 'radio') - Number(place === 'tent') };
}

export function hasReached(climber: Climber, place: Place): boolean {
  const { along, aside } = climberAt(place);
  return climber.along === along && climber.aside === aside;
}

/** The climber `elapsed` seconds later. They never cut through the snow: the way to the tent goes through the camp. */
export function climberAfter(climber: Climber, place: Place, elapsed: number): Climber {
  if (hasReached(climber, place)) return climber;
  const goal = climberAt(place);
  if (elapsed === Infinity) return goal;

  const distance = Math.abs(goal.along - climber.along);
  if (distance === 0) return { ...climber, aside: moveTowards(goal.aside, climber.aside, elapsed * ASIDE_PER_SECOND) };
  if (climber.aside !== 0) return { ...climber, aside: moveTowards(0, climber.aside, elapsed * ASIDE_PER_SECOND) };
  const pace = STOPS_PER_SECOND * Math.max(distance, 1);
  return { ...climber, along: moveTowards(goal.along, climber.along, elapsed * pace) };
}

function moveTowards(goal: number, current: number, step: number): number {
  if (Math.abs(goal - current) <= step) return goal;
  return current + Math.sign(goal - current) * step;
}
