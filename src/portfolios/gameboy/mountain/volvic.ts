import { type Climber, climberAt } from './climber';

const CAMP = climberAt('camp');
const TENT = climberAt('tent');

/** Volvic naps by the tent, and wakes up once the climber is closer to it than to the camp. */
export function isVolvicAwake({ along, aside }: Climber): boolean {
  return along === CAMP.along && Math.abs(aside - TENT.aside) < Math.abs(aside - CAMP.aside);
}
