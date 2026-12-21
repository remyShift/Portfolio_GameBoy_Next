import type { Group } from 'three';
import type { Lettering } from '../lettering';

/** Draws what a project has become in the shop: about one unit high, around the origin, its front to the camera. */
export type ProductMaker = (lettering: Lettering) => Group;
