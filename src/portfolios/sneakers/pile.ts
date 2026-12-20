import { CAREER, type Period, type ProjectId } from '@/content/facts';

/** From the top, the latest first: the order tells the career (ADR 0011). */
export const PILE = ['kasten', 'e-commerce', 'kicksfolio', 'drumn-learn', 'enigma'] as const satisfies ProjectId[];

export type BoxInThePile = (typeof PILE)[number];

/** In the units of the scene, which every length of the pile shares. */
export const BOX_HEIGHT = 1.45;

/** Where the bottom of a box is when the pile rests, the floor being at 0. */
export function restingHeightOf(project: BoxInThePile): number {
  return (PILE.length - 1 - PILE.indexOf(project)) * BOX_HEIGHT;
}

type CareerStep = keyof typeof CAREER;

/** A project made at a school takes the time of that school. The others are a step of the career. */
const SCHOOLS: Record<Exclude<ProjectId, CareerStep>, CareerStep> = { 'drumn-learn': 'le-wagon', enigma: 'ada' };

/** When the project of a box was made. */
export function periodOf(project: ProjectId): Period {
  return CAREER[isCareerStep(project) ? project : SCHOOLS[project]];
}

function isCareerStep(name: string): name is CareerStep {
  return name in CAREER;
}
