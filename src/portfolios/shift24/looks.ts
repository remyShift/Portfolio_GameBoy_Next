import type { ProjectId } from '@/content/facts';
import { GREEN, RED } from './scene/palette';

/** What colours the light and the fog of a fridge: its product, seen through the glass. */
export const PRODUCT_COLOURS: Record<ProjectId, string> = {
  kasten: '#b08d5e',
  'e-commerce': '#d9a3ab',
  kicksfolio: RED,
  'drumn-learn': GREEN,
  enigma: '#4a4d52',
};
