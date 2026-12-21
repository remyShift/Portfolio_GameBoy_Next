import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';

/** From the top, the latest first: the order tells the career (ADR 0011). */
export const PILE = PROJECTS_FROM_THE_LATEST;

export type BoxInThePile = (typeof PILE)[number];

/** In the units of the scene, which every length of the pile shares. */
export const BOX_HEIGHT = 1.45;

/** Where the bottom of a box is when the pile rests, the floor being at 0. */
export function restingHeightOf(project: BoxInThePile): number {
  return (PILE.length - 1 - PILE.indexOf(project)) * BOX_HEIGHT;
}
