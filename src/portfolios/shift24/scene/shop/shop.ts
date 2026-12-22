import { DirectionalLight, Group, HemisphereLight, type PerspectiveCamera, Vector3 } from 'three';
import type { ProjectId } from '@/content/facts';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { type DoorOpening, stagesOf } from '@/portfolios/shift24/door';
import { PRODUCT_COLOURS } from '@/portfolios/shift24/looks';
import { PROJECT_NAMES } from '@/portfolios/shift24/projectNames';
import { SIGNS } from '@/portfolios/shift24/signs';
import type { Lettering } from '../lettering';
import { LEANINGS, PRODUCT_MAKERS } from '../products/products';
import { createFridge, createFridgeParts, type ShopFridge } from './fridge';
import { FRIDGE_WIDTH } from './plan';
import { createRoom } from './room';
import { createTill } from './till';

/** Its fog says what to do, in the language of the page. */
export const GREETING_FRIDGE = 'kasten';
/** What a finger wrote in the fog of the others. */
const SCRIBBLES: Record<Exclude<ProjectId, typeof GREETING_FRIDGE>, string> = {
  'e-commerce': SIGNS.hello,
  kicksfolio: ':)',
  'drumn-learn': '♪ ♫',
  enigma: '>:(',
};

interface Look {
  /** In stops from the street. */
  place: number;
  opening: DoorOpening;
  /** How far the product that is out has turned, in radians. */
  turn: number;
}

/** Everything inside, under its white light. */
export function createShop(lettering: Lettering) {
  const shop = new Group();
  const parts = createFridgeParts(lettering);
  const fridges = PROJECTS_FROM_THE_LATEST.map((project, index) => {
    const fridge = createFridge(
      {
        name: PROJECT_NAMES[project],
        colour: PRODUCT_COLOURS[project],
        product: PRODUCT_MAKERS[project](lettering),
        leaning: LEANINGS[project] ?? 0,
        lettering,
      },
      parts,
    );
    fridge.root.position.x = index * FRIDGE_WIDTH;
    if (project !== GREETING_FRIDGE) fridge.fogged.greet(SCRIBBLES[project], lettering);
    return { project, ...fridge };
  });
  const till = createTill(lettering);
  shop.add(createRoom(), createLights(), till.till, ...fridges.map(({ root }) => root));

  return {
    shop,
    fridges,
    till,
    greet: (words: string) =>
      fridges.find(({ project }) => project === GREETING_FRIDGE)?.fogged.greet(words, lettering),
    show: (camera: PerspectiveCamera, look: Look) => {
      till.print(look.place - fridges.length);
      for (const fridge of fridges) showFridge(fridge, camera, look);
    },
    dispose: () => fridges.forEach(({ fogged }) => fogged.dispose()),
  };
}

const heldAt = new Vector3();

/** Only the fridges that the camera can see are drawn. The product that is out is held in front of it. */
function showFridge(fridge: ShopFridge, camera: PerspectiveCamera, { opening, turn }: Look) {
  const isUpright = camera.aspect < 1;
  const reach = isUpright ? 3.6 : 7;
  Object.assign(fridge.root, { visible: Math.abs(camera.position.x - fridge.root.position.x) < reach });
  const isOpen = opening.phase !== 'shut' && opening.project === fridge.project;
  // Above the story on a phone, on its left on a wide screen.
  if (isUpright) heldAt.set(0, 0.64, -4.6);
  else heldAt.set(-0.55, 0, -3.1);
  fridge.open(stagesOf(isOpen ? opening : { phase: 'shut' }), { at: camera.localToWorld(heldAt), turn });
}

function createLights(): Group {
  const lights = new Group();
  const key = new DirectionalLight('#fff4e0', 1.5);
  key.position.set(-3, 6, 9);
  lights.add(new HemisphereLight('#f7faf8', '#8d948f', 1.35), key);
  return lights;
}
