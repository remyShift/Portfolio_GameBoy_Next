import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';

/** In the units of the scene. The fridges stand in a row, their doors at 0, and the first one is in front of the door. */
export const FRIDGE_WIDTH = 2.2;
/** Where the front of the shop is, across from the fridges. */
export const SHOP_DEPTH = 7.6;
/** The middle of the till, after the last fridge. */
export const TILL_X = PROJECTS_FROM_THE_LATEST.length * FRIDGE_WIDTH + 1.3;
