import type { Floor } from '@/portfolios/door-to-door/looks';
import { ADA } from './ada';
import type { Decor } from './decor';
import { KASTEN } from './kasten';
import { KICKSFOLIO } from './kicksfolio';
import { LE_WAGON } from './leWagon';
import { LYON_CRAFT } from './lyonCraft';
import { MAXIMO } from './maximo';
import { OLIS_LAB } from './olisLab';
import { SPASH } from './spash';
import { YOUR_PLACE } from './yourPlace';

/** What is behind each door that opens. The one of School 42 never does. */
export const DECORS: Record<Exclude<Floor, 'school-42'>, Decor> & Partial<Record<Floor, Decor>> = {
  maximo: MAXIMO,
  ada: ADA,
  'le-wagon': LE_WAGON,
  spash: SPASH,
  kicksfolio: KICKSFOLIO,
  'olis-lab': OLIS_LAB,
  'lyon-craft': LYON_CRAFT,
  kasten: KASTEN,
  'your-place': YOUR_PLACE,
};
