import { type BufferGeometry, DoubleSide, MeshBasicMaterial } from 'three';
import type { Mark } from '../drawing/marks';
import { cutOut } from './cutOut';

/** What a mesh needs to show a piece of paper. */
export interface Sheet {
  geometry: BufferGeometry;
  materials: [drawing: MeshBasicMaterial, slice: MeshBasicMaterial];
}

export interface SheetStore {
  sheetOf: (marks: readonly Mark[]) => Sheet;
  dispose: () => void;
}

/** Cuts each drawing the first time it is asked for, and keeps it: most of a look stays from one floor to the next. */
export function createSheetStore(): SheetStore {
  const sheets = new Map<readonly Mark[], Sheet>();
  // Why: the colours of the paper are those of the drawing, which no light nor tone mapping may change.
  const slice = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, toneMapped: false });

  const cut = (marks: readonly Mark[]): Sheet => {
    const { geometry, drawing } = cutOut(marks);
    return { geometry, materials: [new MeshBasicMaterial({ map: drawing, toneMapped: false }), slice] };
  };

  return {
    sheetOf: (marks) => {
      const sheet = sheets.get(marks) ?? cut(marks);
      sheets.set(marks, sheet);
      return sheet;
    },
    dispose: () => {
      slice.dispose();
      for (const { geometry, materials } of sheets.values()) {
        geometry.dispose();
        const [drawing] = materials;
        drawing.map?.dispose();
        drawing.dispose();
      }
      sheets.clear();
    },
  };
}
