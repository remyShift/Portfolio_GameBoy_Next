import { type BufferGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial } from 'three';
import type { FloorsCopy } from '@/portfolios/door-to-door/floorCopy';
import { type Floor, FLOORS } from '@/portfolios/door-to-door/looks';
import { DOOR, STOREY } from '@/portfolios/door-to-door/plan';
import { createWordSheet } from '../paper/lettering';
import { INK } from '../drawing/marks';
import { DOOR_LEAF, EMPTY_ROOM } from './doorway';
import { inkSketch } from './inkSketch';
import { GROUND, ROOFTOP } from './outside';
import type { Rectangle, Sketch } from './sketch';
import { STAIRCASE } from './stairs';
import { NAME_PLATE, NUMBER_PLATE, PLATE_FRONT, STOREY_SKETCH } from './storey';

// A little more than a right angle, so that the room is seen from where the camera stands.
const WIDE_OPEN = 1.95;
const HINGES = { x: -DOOR.width / 2, z: 22 };

export interface Building {
  structure: Group;
  openDoors: (openingOf: (floor: Floor) => number) => void;
  /** Draws every line again, a little differently. */
  redraw: () => void;
  /** Writes on the plates, once the font is there. */
  nameFloors: (floors: FloorsCopy, fontFamily: string) => void;
  dispose: () => void;
}

interface Storey {
  floor: Floor;
  level: Group;
  leaf: Mesh;
  /** What is behind the door, drawn only while it is open. */
  room: Group;
}

export function createBuilding(): Building {
  const inked = createInkedMeshes();
  const storeys = FLOORS.map((floor) => createStorey(floor, inked.meshOf));
  const ground = inked.meshOf(GROUND);
  const rooftop = inked.meshOf(ROOFTOP);
  rooftop.position.y = FLOORS.length * STOREY;
  const structure = new Group().add(ground, rooftop, ...storeys.map(({ level }) => level));
  const plates: ReturnType<typeof createWordSheet>[] = [];

  return {
    structure,
    openDoors: (openingOf) => {
      for (const { floor, leaf, room } of storeys) {
        const opening = openingOf(floor);
        leaf.rotation.y = -opening * WIDE_OPEN;
        room.visible = opening > 0;
      }
    },
    redraw: inked.redraw,
    nameFloors: (floors, fontFamily) => {
      for (const [number, { floor, level }] of storeys.entries()) {
        const written = [
          plateOf(floors[floor].name, { shape: NAME_PLATE, size: 62, fontFamily }),
          plateOf(String(number), { shape: NUMBER_PLATE, size: 96, fontFamily }),
        ];
        plates.push(...written);
        level.add(...written);
      }
    },
    dispose: () => {
      inked.dispose();
      for (const plate of plates.splice(0)) {
        plate.removeFromParent();
        plate.geometry.dispose();
        plate.material.map?.dispose();
        plate.material.dispose();
      }
    },
  };
}

function createStorey(floor: Floor, meshOf: (sketch: Sketch) => Mesh): Storey {
  const number = FLOORS.indexOf(floor);
  const isLast = number === FLOORS.length - 1;
  const leaf = meshOf(DOOR_LEAF);
  leaf.position.set(HINGES.x, 0, HINGES.z);
  const room = new Group().add(meshOf(EMPTY_ROOM));
  const level = new Group().add(meshOf(STOREY_SKETCH), leaf, room, ...(isLast ? [] : [meshOf(STAIRCASE)]));
  level.position.y = number * STOREY;
  return { floor, level, leaf, room };
}

/** Meshes that share the drawings of their sketch: ten floors are drawn once. */
function createInkedMeshes() {
  const material = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, toneMapped: false });
  const drawingsOf = new Map<Sketch, BufferGeometry[]>();
  const meshes: { mesh: Mesh; drawings: BufferGeometry[] }[] = [];
  let shown = 0;

  return {
    meshOf: (sketch: Sketch): Mesh => {
      const drawings = drawingsOf.get(sketch) ?? inkSketch(sketch);
      drawingsOf.set(sketch, drawings);
      const mesh = new Mesh(drawings[0], material);
      meshes.push({ mesh, drawings });
      return mesh;
    },
    redraw: () => {
      shown += 1;
      for (const { mesh, drawings } of meshes) mesh.geometry = drawings[shown % drawings.length] ?? mesh.geometry;
    },
    dispose: () => {
      material.dispose();
      for (const drawings of drawingsOf.values()) drawings.forEach((drawing) => drawing.dispose());
    },
  };
}

interface PlateOptions {
  shape: Rectangle;
  size: number;
  fontFamily: string;
}

function plateOf(text: string, { shape, size, fontFamily }: PlateOptions) {
  const margin = 6;
  const sheet = { width: shape.right - shape.left - margin, height: shape.top - shape.bottom - margin };
  const plate = createWordSheet({ text, size, ink: INK }, sheet, fontFamily);
  plate.position.set((shape.left + shape.right) / 2, (shape.bottom + shape.top) / 2, PLATE_FRONT + 1);
  return plate;
}
