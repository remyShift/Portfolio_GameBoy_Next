import { Mesh, type Object3D } from 'three';
import type { Floor } from '@/portfolios/door-to-door/looks';
import type { InkedMeshes } from '../building/inkedMeshes';
import type { Mark } from '../drawing/marks';
import { createSheetStore } from '../paper/sheetStore';
import { DECORS } from './decors';

export interface Furniture {
  /** Makes what is behind the door of a floor, or nothing where the room stays empty. */
  make: (floor: Floor) => Object3D[];
  dispose: () => void;
}

export function createFurniture({ meshOf }: Pick<InkedMeshes, 'meshOf'>): Furniture {
  const sheets = createSheetStore();
  const cut = (marks: Mark[]) => {
    const { geometry, materials } = sheets.sheetOf(marks);
    return new Mesh(geometry, materials);
  };

  return {
    make: (floor) =>
      (DECORS[floor] ?? []).map(({ x = 0, y = 0, z = 0, turn = 0, scale = 1, ...piece }) => {
        const mesh = 'sketch' in piece ? meshOf(piece.sketch) : cut(piece.marks);
        mesh.position.set(x, y, z);
        mesh.rotation.z = turn;
        mesh.scale.setScalar(scale);
        if ('marks' in piece && piece.facesLeft) mesh.scale.x = -scale;
        return mesh;
      }),
    dispose: sheets.dispose,
  };
}
