import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { createStopLine } from '@/scene/stopLine';

/** Where the visit stops a moment: in the street, in front of each fridge, then at the till. */
export const STOPS = ['street', ...PROJECTS_FROM_THE_LATEST, 'till'] as const;

export type Stop = (typeof STOPS)[number];

export const STOP_LINE = createStopLine<Stop>(STOPS);

/** How far the page scrolls from the street to the till. The ticket comes after. */
export const { length: WALK_LENGTH, scrollTo } = STOP_LINE;
