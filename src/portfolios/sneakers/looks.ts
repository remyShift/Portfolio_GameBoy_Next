import type { ProjectId } from '@/content/facts';

/** The colour of each box, as the mock-up approved by Rémy paints them, from the top of the pile. */
export const BOX_COLOURS: Record<ProjectId, string> = {
  kasten: '#b8432b',
  'e-commerce': '#ffc4d0',
  kicksfolio: '#ff6a1f',
  'drumn-learn': '#ffd52e',
  enigma: '#26366e',
};

/** The box that waits for the project of the visitor. */
export const EMPTY_BOX_COLOUR = '#fbfaf7';
