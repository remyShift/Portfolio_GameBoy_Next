import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { createStopLine } from '@/scene/stopLine';

/** Where the visit stops a moment: in the street, in front of each fridge, then at the till. */
export const STOPS = ['street', ...PROJECTS_FROM_THE_LATEST, 'till'] as const;

export type Stop = (typeof STOPS)[number];

export const STOP_LINE = createStopLine<Stop>(STOPS);

/** How far the page scrolls from the street to the till. The ticket comes after. */
export const { length: WALK_LENGTH, scrollTo } = STOP_LINE;

/** The first one after the doors: the latest project. */
export const FIRST_FRIDGE: Stop = STOPS[1];

/** How far the page scrolls while the shop is shut, in screens: close enough to press its doors. */
export const DOORSTEP = 0.45;
