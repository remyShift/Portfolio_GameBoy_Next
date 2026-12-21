import { CAREER, type Period, type ProjectId } from './facts';

/** The latest first. */
export const PROJECTS_FROM_THE_LATEST = [
  'kasten',
  'e-commerce',
  'kicksfolio',
  'drumn-learn',
  'enigma',
] as const satisfies readonly ProjectId[];

type CareerStep = keyof typeof CAREER;

/** A project made at a school takes the time of that school. The others are a step of the career. */
const SCHOOLS: Record<Exclude<ProjectId, CareerStep>, CareerStep> = { 'drumn-learn': 'le-wagon', enigma: 'ada' };

/** When a project was made. */
export function periodOf(project: ProjectId): Period {
  return CAREER[isCareerStep(project) ? project : SCHOOLS[project]];
}

function isCareerStep(name: string): name is CareerStep {
  return name in CAREER;
}
