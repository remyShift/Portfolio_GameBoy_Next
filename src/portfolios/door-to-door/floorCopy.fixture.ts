import { recordOfFloors } from './looks';
import { storiesIn } from './stories';

/** What the tests of the controls say about the floors. The stories are the real ones. */
export const FLOORS_COPY = recordOfFloors((floor, number) => ({
  name: floor,
  fullName: `Floor ${number}, ${floor}`,
  ring: `Ring at ${floor}`,
  opened: `${floor} opens`,
  slammed: `${floor} is slammed`,
  story: storiesIn('en')[floor],
}));
