import type { Floor } from '@/portfolios/door-to-door/looks';
import type { Decor } from './decor';
import { KICKSFOLIO } from './kicksfolio';
import { MAXIMO } from './maximo';
import { YOUR_PLACE } from './yourPlace';

/** What is behind each door that opens. The others have an empty room. */
export const DECORS: Partial<Record<Floor, Decor>> = {
  maximo: MAXIMO,
  kicksfolio: KICKSFOLIO,
  'your-place': YOUR_PLACE,
};
