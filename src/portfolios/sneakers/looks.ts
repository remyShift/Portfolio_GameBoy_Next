import type { ProjectId } from '@/content/facts';
import type { Stop } from './stops';

/** The colours of a box, as the mock-up approved by Rémy paints them. */
export interface BoxLook {
  box: string;
  lid: string;
  /** Of what is printed on it. */
  ink: string;
  /** Of the studio while it is in view. */
  studio: string;
}

export const BOX_LOOKS: Record<ProjectId, BoxLook> = {
  kasten: { box: '#b8432b', lid: '#8f2f1e', ink: '#ffe9c4', studio: '#f3b23c' },
  'e-commerce': { box: '#ffc4d0', lid: '#f7a3b5', ink: '#a3123f', studio: '#f2644f' },
  kicksfolio: { box: '#ff6a1f', lid: '#e2500b', ink: '#fff4e8', studio: '#22b59a' },
  'drumn-learn': { box: '#ffd52e', lid: '#f0bc0a', ink: '#3a1d9e', studio: '#8a63f5' },
  enigma: { box: '#26366e', lid: '#1a2650', ink: '#7dfc6a', studio: '#4db8ff' },
};

/** The box that waits for the project of the visitor. */
export const EMPTY_BOX_LOOK: BoxLook = { box: '#fbfaf7', lid: '#ece8e0', ink: '#e0321f', studio: '#ff8fb0' };

export const INK = '#1b1410';
/** The steel of the gauge. */
export const STEEL = '#d9dce0';

const STUDIO_AT_THE_TOP = '#ffd0bd';
const STUDIO_AT_THE_GAUGE = '#e8402c';

/** The colour of the studio at a stop: that of the box in view, or of what stands there. */
export function studioColourAt(stop: Stop): string {
  if (stop === 'top') return STUDIO_AT_THE_TOP;
  if (stop === 'gauge') return STUDIO_AT_THE_GAUGE;
  if (stop === 'empty-box') return EMPTY_BOX_LOOK.studio;
  return BOX_LOOKS[stop].studio;
}

/** What stands for a stop in the little pile that leads to each one. */
export function markColourOf(stop: Stop): string {
  if (stop === 'top') return INK;
  if (stop === 'gauge') return STEEL;
  if (stop === 'empty-box') return EMPTY_BOX_LOOK.box;
  return BOX_LOOKS[stop].box;
}
