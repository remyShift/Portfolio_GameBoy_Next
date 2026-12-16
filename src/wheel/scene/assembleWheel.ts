import { Color, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, type Object3D, type Texture, Vector3 } from 'three';
import { PORTFOLIOS, type Portfolio } from '@/lib/portfolioChoice';
import { pegCountFor } from '../seats';

interface Look {
  miniature: string;
  /** Where the camera goes in. */
  entrance: string;
  /** The background of its page, so that the page is already there when the camera goes in. */
  color: string;
}

const LOOKS: Record<Portfolio, Look> = {
  gameboy: { miniature: 'Miniature_GameBoy', entrance: 'GameBoy_Screen', color: '#b9b1ac' },
  'door-to-door': { miniature: 'Miniature_DoorToDoor', entrance: 'DoorToDoor_Door', color: '#eee3cf' },
};

export interface Entrance {
  place: Vector3;
  facing: Vector3;
}

// The others are only there to be copied.
const PARTS_IN_PLACE = ['Wheel', 'Pointer', 'Stand'];

export interface Wheel {
  /** Turns around z, with everything it holds. */
  body: Object3D;
  /** Turns around z when a peg pushes it. */
  pointer: Object3D;
  /** Where the camera goes in each portfolio, when its miniature is at the top. */
  entrances: Record<Portfolio, Entrance>;
  /** Takes the copies away and frees them. The model frees what they are copies of. */
  dispose: () => void;
}

/** Puts the parts of the model together. Each part that comes several times is drawn in one go. */
export function assembleWheel(model: Object3D, seats: readonly Portfolio[], gold: Texture): Wheel {
  // Why: the copies are placed from the places of the parts, which a model only works out once it is drawn.
  model.updateMatrixWorld();
  const copies = [seatsOf(model, seats), ...miniaturesOf(model, seats), pegsOf(model, pegCountFor(seats.length))];
  for (const part of model.children) part.visible = PARTS_IN_PLACE.includes(part.name);
  const body = nodeOf(model, 'Wheel').add(...copies);
  for (const mesh of meshesIn(model)) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (mesh.material.name === 'Gold') mesh.material.envMap = gold;
  }

  return {
    body,
    pointer: nodeOf(model, 'Pointer'),
    entrances: {
      gameboy: entranceOf(model, 'gameboy', seats.length),
      'door-to-door': entranceOf(model, 'door-to-door', seats.length),
    },
    dispose: () => copies.forEach((copy) => copy.removeFromParent().dispose()),
  };
}

function entranceOf(model: Object3D, portfolio: Portfolio, seatCount: number): Entrance {
  const entrance = new Matrix4().multiplyMatrices(
    nodeOf(model, `Seat_${seatCount}_Miniature`).matrix,
    nodeOf(model, LOOKS[portfolio].entrance).matrix,
  );
  return {
    place: new Vector3().setFromMatrixPosition(entrance),
    facing: new Vector3().setFromMatrixColumn(entrance, 2).normalize(),
  };
}

function seatsOf(model: Object3D, seats: readonly Portfolio[]): InstancedMesh {
  const copies = repeat(meshOf(model, `Seat_${seats.length}`), turnsOf(seats.length));
  copies.material.color.set('#ffffff');
  seats.forEach((portfolio, seat) => copies.setColorAt(seat, new Color(LOOKS[portfolio].color)));
  return copies;
}

function miniaturesOf(model: Object3D, seats: readonly Portfolio[]): InstancedMesh[] {
  const placeInSeat = nodeOf(model, `Seat_${seats.length}_Miniature`).matrix;
  const turns = turnsOf(seats.length);

  return PORTFOLIOS.map((portfolio) => {
    const places = turns
      .filter((_, seat) => seats[seat] === portfolio)
      .map((turn) => new Matrix4().multiplyMatrices(turn, placeInSeat));
    return repeat(meshOf(model, LOOKS[portfolio].miniature), places);
  });
}

function pegsOf(model: Object3D, count: number): InstancedMesh {
  // Half a gap away from the top, for the pointer to rest between two of them.
  return repeat(meshOf(model, 'Peg'), turnsOf(count, 0.5));
}

/** A whole turn cut in equal parts, clockwise from the top. */
function turnsOf(count: number, offset = 0): Matrix4[] {
  return Array.from({ length: count }, (_, index) =>
    new Matrix4().makeRotationZ((-2 * Math.PI * (index + offset)) / count),
  );
}

function repeat({ geometry, material }: StandardMesh, places: Matrix4[]) {
  const copies = new InstancedMesh(geometry, material, places.length);
  places.forEach((place, index) => copies.setMatrixAt(index, place));
  return copies;
}

function meshesIn(model: Object3D): StandardMesh[] {
  const meshes: StandardMesh[] = [];
  model.traverse((node) => {
    if (isStandardMesh(node)) meshes.push(node);
  });
  return meshes;
}

type StandardMesh = Mesh<Mesh['geometry'], MeshStandardMaterial>;

function meshOf(model: Object3D, name: string): StandardMesh {
  const node = nodeOf(model, name);
  if (isStandardMesh(node)) return node;
  throw new Error(`The node ${name} of the wheel has no standard material`);
}

function isStandardMesh(node: Object3D): node is StandardMesh {
  return node instanceof Mesh && node.material instanceof MeshStandardMaterial;
}

function nodeOf(model: Object3D, name: string): Object3D {
  const node = model.getObjectByName(name);
  if (!node) throw new Error(`The wheel has no node named ${name}`);
  return node;
}
