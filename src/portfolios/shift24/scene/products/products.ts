import type { ProjectId } from '@/content/facts';
import { createDrumCan } from './drumCan';
import { createLunchTray } from './lunchTray';
import { createMaskPouch } from './maskPouch';
import { createNoodleCup } from './noodleCup';
import type { ProductMaker } from './product';
import { createRiceTriangle } from './riceTriangle';

export const PRODUCT_MAKERS: Record<ProjectId, ProductMaker> = {
  kasten: createLunchTray,
  'e-commerce': createMaskPouch,
  kicksfolio: createNoodleCup,
  'drumn-learn': createDrumCan,
  enigma: createRiceTriangle,
};

/** How each one leans back on its shelf, in radians: a tray would not stand by itself. */
export const LEANINGS: Partial<Record<ProjectId, number>> = { kasten: -0.2 };
