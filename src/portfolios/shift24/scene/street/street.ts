import { Group } from 'three';
import type { Lettering } from '../lettering';
import { createFacade } from './facade';
import { layGround } from './ground';
import { createRain } from './rain';
import { buildWindows } from './shopWindow';
import { furnishSidewalk } from './sidewalk';
import { hangSigns } from './signage';
import { createSlidingDoors } from './slidingDoors';

interface Look {
  /** In stops from the street, which is behind the camera from the first one on. */
  place: number;
  /** Of its sliding doors, from 0 to 1. */
  doorsOpening: number;
  elapsed: number;
  prefersLessMotion: boolean;
}

/** The street, at night. The front of the shop is at 0, and the camera comes from the front. */
export function createStreet(lettering: Lettering) {
  const street = new Group();
  // What shines, and that the wet ground reflects.
  const lit = new Group();
  const { doors, slide, say } = createSlidingDoors(lettering);
  const { rain, fall } = createRain();
  street.add(createFacade(), lit, doors, rain);
  buildWindows({ street, lit }, lettering);
  hangSigns({ street, lit }, lettering);
  furnishSidewalk({ street, lit }, lettering);
  layGround(street, lit);

  return {
    street,
    /** Where the visitor presses to go in. */
    doors,
    say,
    /** Returns whether something still moves there: the rain never stops, for who does not mind. */
    show: ({ place, doorsOpening, elapsed, prefersLessMotion }: Look): boolean => {
      street.visible = place < 1;
      rain.visible = !prefersLessMotion;
      slide(doorsOpening);
      if (!street.visible || prefersLessMotion) return false;
      fall(elapsed);
      return true;
    },
  };
}
