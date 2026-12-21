import { Color, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, type Object3D, Vector3 } from 'three';
import { ON_THE_WHEEL, type PortfolioOnTheWheel } from '@/lib/portfolioChoice';
import { pegCountFor } from '../seats';

interface Look {
  miniature: string;
  /** Where the camera goes in. */
  entrance: string;
  /** Of its seats. */
  color: string;
  /** The background of its page, which its seats take when the camera goes in: the page is then already there. */
  pageColor: string;
}

const LOOKS: Record<PortfolioOnTheWheel, Look> = {
  gameboy: { miniature: 'Miniature_GameBoy', entrance: 'GameBoy_Screen', color: '#f9b6ca', pageColor: '#b9b1ac' },
  'door-to-door': {
    miniature: 'Miniature_DoorToDoor',
    entrance: 'DoorToDoor_Door',
    color: '#f6ead0',
    pageColor: '#eee3cf',
  },
  // Why sky blue: a peach seat could not be told from the pink of the GameBoy, and an orange one was too loud beside the
  // pink and the ivory (Rémy, 21 December 2026). The page is the peach, lit in the middle.
  sneakers: { miniature: 'Miniature_Sneakers', entrance: 'Sneakers_Box', color: '#a9cdea', pageColor: '#ffdacc' },
  // The page opens on a street at night.
  shift24: { miniature: 'Miniature_Shift24', entrance: 'Shift24_Door', color: '#b5dcc3', pageColor: '#07080b' },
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
  entrances: Record<PortfolioOnTheWheel, Entrance>;
  /** Gives the seats of a portfolio the colour of its page, from 0, not at all, to 1. */
  turnIntoPage: (portfolio: PortfolioOnTheWheel, part: number) => void;
  /** Takes the copies away and frees them. The model frees what they are copies of. */
  dispose: () => void;
}

/** Puts the parts of the model together. Each part that comes several times is drawn in one go. */
export function assembleWheel(model: Object3D, seats: readonly PortfolioOnTheWheel[]): Wheel {
  // Why: the copies are placed from the places of the parts, which a model only works out once it is drawn.
  model.updateMatrixWorld();
  const colouredSeats = seatsOf(model, seats);
  const copies = [colouredSeats, ...miniaturesOf(model, seats), pegsOf(model, pegCountFor(seats.length))];
  for (const part of model.children) part.visible = PARTS_IN_PLACE.includes(part.name);
  const body = nodeOf(model, 'Wheel').add(...copies);
  for (const mesh of meshesIn(model)) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  }

  return {
    body,
    pointer: nodeOf(model, 'Pointer'),
    entrances: {
      gameboy: entranceOf(model, 'gameboy', seats.length),
      'door-to-door': entranceOf(model, 'door-to-door', seats.length),
      sneakers: entranceOf(model, 'sneakers', seats.length),
      shift24: entranceOf(model, 'shift24', seats.length),
    },
    turnIntoPage: (portfolio, part) => colourSeats(colouredSeats, seats, { portfolio, part }),
    dispose: () => copies.forEach((copy) => copy.removeFromParent().dispose()),
  };
}

function entranceOf(model: Object3D, portfolio: PortfolioOnTheWheel, seatCount: number): Entrance {
  const entrance = new Matrix4().multiplyMatrices(
    nodeOf(model, `Seat_${seatCount}_Miniature`).matrix,
    nodeOf(model, LOOKS[portfolio].entrance).matrix,
  );
  return {
    place: new Vector3().setFromMatrixPosition(entrance),
    facing: new Vector3().setFromMatrixColumn(entrance, 2).normalize(),
  };
}

function seatsOf(model: Object3D, seats: readonly PortfolioOnTheWheel[]): InstancedMesh {
  const copies = repeat(meshOf(model, `Seat_${seats.length}`), turnsOf(seats.length));
  copies.material.color.set('#ffffff');
  seats.forEach((portfolio, seat) => copies.setColorAt(seat, new Color(LOOKS[portfolio].color)));
  return copies;
}

interface Page {
  portfolio: PortfolioOnTheWheel;
  part: number;
}

function colourSeats(copies: InstancedMesh, seats: readonly PortfolioOnTheWheel[], { portfolio, part }: Page) {
  const { color, pageColor } = LOOKS[portfolio];
  const mixed = new Color(color).lerp(new Color(pageColor), part);
  seats.forEach((seated, seat) => {
    if (seated === portfolio) copies.setColorAt(seat, mixed);
  });
  const { instanceColor } = copies;
  if (instanceColor) instanceColor.needsUpdate = true;
}

function miniaturesOf(model: Object3D, seats: readonly PortfolioOnTheWheel[]): InstancedMesh[] {
  const placeInSeat = nodeOf(model, `Seat_${seats.length}_Miniature`).matrix;
  const turns = turnsOf(seats.length);

  return ON_THE_WHEEL.map((portfolio) => {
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
