import type { Texture } from 'three';
import { barcodeOf } from '@/portfolios/sneakers/label';
import type { BoxInThePile } from '@/portfolios/sneakers/pile';
import type { Typefaces } from '../useTypefaces';
import { createDrumnLearn } from './drumnLearn';
import { createEnigma } from './enigma';
import { createKasten } from './kasten';
import { createKicksfolio } from './kicksfolio';
import { createOlisLab } from './olisLab';
import type { Thing } from './parts';

/** What rises out of each box, the object of its project. */
export function createThings({ typefaces, screenshot }: { typefaces: Typefaces; screenshot: Texture }) {
  const { marks, label } = typefaces;
  return {
    kasten: createKasten(marks.kasten.families),
    'e-commerce': createOlisLab({ mark: marks['e-commerce'].families, text: label.text }),
    kicksfolio: createKicksfolio({ screenshot, barcode: barcodeOf('kicksfolio'), families: label.text }),
    'drumn-learn': createDrumnLearn(),
    enigma: createEnigma(),
  } satisfies Record<BoxInThePile, Thing>;
}
