import { createStopLine } from '@/scene/stopLine';
import { PILE } from './pile';

/** Where the visit stops a moment, from the top of the pile to its foot. */
export const STOPS = ['top', ...PILE, 'gauge', 'empty-box'] as const;

export type Stop = (typeof STOPS)[number];

export const STOP_LINE = createStopLine<Stop>(STOPS);

/** From the top of the pile to the empty box. */
export const { length: PAGE_LENGTH, placeAt, scrollTo, closestTo: closestStopTo } = STOP_LINE;
