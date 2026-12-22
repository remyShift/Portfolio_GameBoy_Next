import { createTour, type Tour } from './tour';

/** A visit whose doors are open at once: the walk through them goes by with the images of the scene. */
export function createTourOfTheOpenShop(): Tour {
  const tour = createTour();
  tour.preferLessMotion(true);
  tour.enter();
  tour.goOn();
  tour.preferLessMotion(false);
  return tour;
}
