import { DirectionalLight, Group, HemisphereLight, type PerspectiveCamera } from 'three';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { PRODUCT_COLOURS } from '../../looks';
import { PROJECT_NAMES } from '../../projectNames';
import type { Lettering } from '../lettering';
import { print } from '../painter';
import { GLASS, paintFog } from './fogPrint';
import { createFridge, createFridgeParts } from './fridge';
import { FRIDGE_WIDTH } from './plan';
import { createRoom } from './room';

/** Everything inside, under its white light. */
export function createShop(lettering: Lettering) {
  const shop = new Group();
  const parts = createFridgeParts(lettering);
  const fridges = PROJECTS_FROM_THE_LATEST.map((project, index) => {
    const colour = PRODUCT_COLOURS[project];
    const fog = print(GLASS, (painter) => paintFog(painter, colour));
    const fridge = createFridge({ name: PROJECT_NAMES[project], colour, fog, lettering }, parts);
    fridge.root.position.x = index * FRIDGE_WIDTH;
    return fridge;
  });
  shop.add(createRoom(), createLights(), ...fridges.map(({ root }) => root));

  return {
    shop,
    /** Only the fridges that the camera can see are drawn. */
    show: (camera: PerspectiveCamera) => {
      const reach = camera.aspect < 1 ? 3.6 : 7;
      for (const { root } of fridges) root.visible = Math.abs(camera.position.x - root.position.x) < reach;
    },
  };
}

function createLights(): Group {
  const lights = new Group();
  const key = new DirectionalLight('#fff4e0', 1.5);
  key.position.set(-3, 6, 9);
  lights.add(new HemisphereLight('#f7faf8', '#8d948f', 1.35), key);
  return lights;
}
