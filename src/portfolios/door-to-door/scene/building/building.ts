import { Group, type Mesh } from 'three';
import { type Floor, FLOORS } from '@/portfolios/door-to-door/looks';
import { DOOR, STOREY } from '@/portfolios/door-to-door/plan';
import { createFurniture, type Furniture } from '../rooms/furniture';
import { DOOR_LEAF, EMPTY_ROOM } from './doorway';
import { createInkedMeshes, type InkedMeshes } from './inkedMeshes';
import { GROUND, ROOFTOP } from './outside';
import { createSigns, type Signs } from './signs';
import { STAIRCASE } from './stairs';
import { STOREY_SKETCH } from './storey';

// A little more than a right angle, so that the room is seen from where the camera stands.
const WIDE_OPEN = 1.95;
const HINGES = { x: -DOOR.width / 2, z: 22 };

// How far the wall goes each way when a door is slammed, and how many times it does.
const SHAKE = { reach: 14, turns: 7 };

export interface Building extends Pick<Signs, 'letter'> {
  structure: Group;
  openDoors: (openingOf: (floor: Floor) => number) => void;
  /** Makes what is behind a door before it opens. A room that nobody visits stays empty. */
  furnish: (floor: Floor) => void;
  /** Shows how many times the door of a floor was slammed, and how much its wall still shakes. */
  refuse: (floor: Floor, visit: { refusals: number; jolt: number }) => void;
  /** Draws every line again, a little differently. */
  redraw: () => void;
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
  const furniture = createFurniture(inked);
  const storeys = FLOORS.map((floor) => createStorey(floor, inked.meshOf));
  const ground = inked.meshOf(GROUND);
  const rooftop = inked.meshOf(ROOFTOP);
  rooftop.position.y = FLOORS.length * STOREY;
  const structure = new Group().add(ground, rooftop, ...storeys.map(({ level }) => level));
  const furnish = furnishOnce(storeys, furniture);
  const signs = createSigns(new Map(storeys.map(({ floor, level }) => [floor, level])));

  return {
    structure,
    openDoors: (openingOf) => {
      for (const { floor, leaf, room } of storeys) {
        const opening = openingOf(floor);
        if (opening > 0) furnish(floor);
        leaf.rotation.y = -opening * WIDE_OPEN;
        room.visible = opening > 0;
      }
    },
    furnish,
    refuse: (refusing, { refusals, jolt }) => {
      signs.refuse(refusing, { refusals, jolt });
      for (const { floor, level } of storeys) {
        const shake = floor === refusing ? Math.sin(jolt * SHAKE.turns * 2 * Math.PI) * jolt : 0;
        level.position.x = shake * SHAKE.reach;
      }
    },
    redraw: inked.redraw,
    letter: signs.letter,
    dispose: () => {
      inked.dispose();
      furniture.dispose();
      signs.dispose();
    },
  };
}

function furnishOnce(storeys: Storey[], furniture: Furniture): (floor: Floor) => void {
  const furnished = new Set<Floor>();
  return (floor) => {
    if (furnished.has(floor)) return;
    furnished.add(floor);
    for (const piece of furniture.make(floor)) storeys[FLOORS.indexOf(floor)]?.room.add(piece);
  };
}

function createStorey(floor: Floor, meshOf: InkedMeshes['meshOf']): Storey {
  const number = FLOORS.indexOf(floor);
  const isLast = number === FLOORS.length - 1;
  const leaf = meshOf(DOOR_LEAF);
  leaf.position.set(HINGES.x, 0, HINGES.z);
  const room = new Group().add(meshOf(EMPTY_ROOM));
  const level = new Group().add(meshOf(STOREY_SKETCH), leaf, room, ...(isLast ? [] : [meshOf(STAIRCASE)]));
  level.position.y = number * STOREY;
  return { floor, level, leaf, room };
}
