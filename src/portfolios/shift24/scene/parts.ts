import {
  AdditiveBlending,
  BoxGeometry,
  type BufferGeometry,
  Color,
  type Material,
  Mesh,
  MeshBasicMaterial,
  type MeshBasicMaterialParameters,
  MeshStandardMaterial,
  type MeshStandardMaterialParameters,
  type Object3D,
  PlaneGeometry,
  type Texture,
} from 'three';

/** Takes the light of the shop. */
export function matte(colour: string, parameters: MeshStandardMaterialParameters = {}): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: colour, roughness: 0.62, ...parameters });
}

/** Keeps its colour whatever the light: what shines, or what was painted with its own light. */
export function flat(colour: string, parameters: MeshBasicMaterialParameters = {}): MeshBasicMaterial {
  return new MeshBasicMaterial({ color: colour, ...parameters });
}

/** As matte, in the street at night. */
export function dim(
  colour: string,
  { light, ...parameters }: MeshStandardMaterialParameters & { light: number },
): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: new Color(colour).multiplyScalar(light), roughness: 0.62, ...parameters });
}

/** Light on something, or in the air. */
export function shine(map: Texture, opacity = 1): MeshBasicMaterial {
  return flat('#fff', { map, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false });
}

export function glass(opacity: number): MeshBasicMaterial {
  return flat('#d5efe4', { transparent: true, opacity, depthWrite: false });
}

export function steel(): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: '#b9bdbc', metalness: 0.85, roughness: 0.3 });
}

interface Placing {
  material: Material;
  at?: [number, number, number];
}

export function addMesh(parent: Object3D, geometry: BufferGeometry, { material, at = [0, 0, 0] }: Placing): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

export function addBox(parent: Object3D, size: [number, number, number], placing: Placing): Mesh {
  return addMesh(parent, new BoxGeometry(...size), placing);
}

export function addPlane(parent: Object3D, size: [number, number], placing: Placing): Mesh {
  return addMesh(parent, new PlaneGeometry(...size), placing);
}
