import {
  Bone,
  type BufferGeometry,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Matrix4,
  Mesh,
  type Object3D,
  Quaternion,
  Skeleton,
  SkinnedMesh,
  Sphere,
  Uint16BufferAttribute,
  Vector3,
} from 'three';
import { LINK_COUNT, LINK_LENGTH } from '../charm';

/** The charm of the model with bones along its chain, so that it bends. Seen from the node it hangs from. */
export interface CharmRig {
  object: Object3D;
  /** Where the top of the chain turns. */
  hook: Vector3;
  /** Bends the chain: where each link points, from the top down. */
  bend: (links: Vector3[]) => void;
  free: () => void;
}

// The chain hangs a little away from the peg that holds it.
const HOOK = new Vector3(0.17, 0, 0);
const DOWN = new Vector3(0, -1, 0);
// Where one bone bends into the next, in links down the chain. The peg turns on itself and stays in its hole: the ring
// around it is the first to lean. What the chain carries starts just after the last bend, and stays in one piece.
const BENDS = [
  { start: 0.1, end: 0.45 },
  ...Array.from({ length: LINK_COUNT - 1 }, (_, joint) => ({ start: joint + 0.6, end: joint + 1.1 })),
];

export function rigCharm(shell: Object3D): CharmRig {
  // The first one for the peg, then one for each link.
  const bones = Array.from({ length: LINK_COUNT + 1 }, () => new Bone());
  placeBones(
    bones,
    Array.from({ length: LINK_COUNT }, () => DOWN),
  );
  const skeleton = new Skeleton(bones, bones.map(inverseOf));

  const object = new Group();
  const meshes = meshesIn(shell).map((mesh) => skinnedCopyOf(mesh, skeleton));
  object.add(...bones, ...meshes);

  return {
    object,
    hook: HOOK,
    bend: (links) => placeBones(bones, links),
    free: () => {
      skeleton.dispose();
      for (const { geometry, material } of meshes) {
        geometry.dispose();
        [material].flat().forEach((part) => part.dispose());
      }
    },
  };
}

function placeBones([peg, ...bones]: Bone[], links: Vector3[]) {
  const [first] = links;
  if (peg && first) {
    peg.position.copy(HOOK);
    peg.rotation.set(Math.atan2(-first.z, -first.y), 0, 0);
  }

  const joint = HOOK.clone();
  for (const [index, link] of links.entries()) {
    bones[index]?.position.copy(joint);
    bones[index]?.quaternion.copy(new Quaternion().setFromUnitVectors(DOWN, link));
    joint.addScaledVector(link, LINK_LENGTH);
  }
}

function inverseOf(bone: Bone): Matrix4 {
  bone.updateMatrix();
  return bone.matrix.clone().invert();
}

function meshesIn(shell: Object3D): Mesh[] {
  const meshes: Mesh[] = [];
  shell.traverse((node) => {
    if (node instanceof Mesh) meshes.push(node);
  });
  return meshes;
}

/** Why: a material shared with parts that do not bend would be prepared again at each frame, for one then the other. */
function skinnedCopyOf({ geometry, material }: Mesh, skeleton: Skeleton): SkinnedMesh {
  const copies = [material].flat().map((part) => part.clone());
  const [copy] = copies;
  const mesh = new SkinnedMesh(skinnedShapeOf(geometry), copies.length === 1 ? copy : copies);
  mesh.bind(skeleton, new Matrix4());
  // As far as the chain reaches. Measured by three.js, it would be that of a chain that hangs down.
  mesh.boundingSphere = new Sphere(HOOK.clone(), (LINK_COUNT + 1) * LINK_LENGTH);
  return mesh;
}

/** Ties each point of the charm to the two bones it lies between. */
function skinnedShapeOf(geometry: BufferGeometry): BufferGeometry {
  const shape = geometry.clone();
  const places = shape.getAttribute('position');
  const ties = Array.from({ length: places.count }, (_, index) => tieAt(-places.getY(index) / LINK_LENGTH));
  shape.setAttribute(
    'skinIndex',
    new Uint16BufferAttribute(
      ties.flatMap(({ bone }) => [bone, bone + 1, 0, 0]),
      4,
    ),
  );
  shape.setAttribute(
    'skinWeight',
    new Float32BufferAttribute(
      ties.flatMap(({ next }) => [1 - next, next, 0, 0]),
      4,
    ),
  );
  return shape;
}

/** The bone above a point this far down the chain, in links, and the part that the next bone has in its place. */
function tieAt(along: number): { bone: number; next: number } {
  const reached = BENDS.findIndex(({ end }) => along <= end);
  const bone = reached === -1 ? BENDS.length - 1 : reached;
  const { start, end } = BENDS[bone] ?? { start: along, end: along };
  return { bone, next: MathUtils.clamp(MathUtils.inverseLerp(start, end, along), 0, 1) };
}
