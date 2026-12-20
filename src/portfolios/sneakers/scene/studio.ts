import {
  BackSide,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  type PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  ShadowMaterial,
  SphereGeometry,
  type Texture,
  Vector2,
  Vector3,
} from 'three';

// Lighter in the middle, behind the pile, and darker towards the edges of the screen.
const BACKDROP_SHADER = {
  vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 colour;uniform vec2 screen;
void main(){vec2 p=gl_FragCoord.xy/screen-vec2(.5,.56);float d=length(p*vec2(.9,1.));
gl_FragColor=vec4(mix(colour+(1.-colour)*.2,colour*.9,smoothstep(.05,.8,d)),1.);
#include <colorspace_fragment>
}`,
};

/** A studio of one colour, around the camera, with a floor that only takes the shadows. */
export function createStudio() {
  const colour = new Color();
  const screen = new Vector2(1, 1);
  const backdrop = new Mesh(
    new SphereGeometry(60, 32, 24),
    new ShaderMaterial({
      ...BACKDROP_SHADER,
      side: BackSide,
      depthWrite: false,
      toneMapped: false,
      uniforms: { colour: { value: colour }, screen: { value: screen } },
    }),
  );
  backdrop.renderOrder = -10;
  backdrop.frustumCulled = false;
  const floor = new Mesh(new PlaneGeometry(80, 80), new ShadowMaterial({ color: '#2a0d08', opacity: 0.26 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const studio = new Group();
  studio.add(backdrop, floor);
  return { studio, colour, screen, backdrop, dispose: () => [backdrop, floor].forEach(disposeMesh) };
}

export type Studio = ReturnType<typeof createStudio>;

/** The sun, which follows what the camera looks at, so that the shadows are sharp wherever it goes. */
export function createLights() {
  const sun = new DirectionalLight('#fff3e2', 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.radius = 4;
  sun.shadow.blurSamples = 10;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -7.5, right: 7.5, top: 8, bottom: -7, near: 1, far: 34 });
  const sky = new HemisphereLight('#ffffff', '#ffd9c0', 0.75);
  const lights = new Group();
  lights.add(sun, sun.target, sky);
  const fromTheTarget = new Vector3(5.5, 11, 8);
  return {
    lights,
    follow: (target: Vector3) => {
      sun.target.position.copy(target);
      sun.position.copy(target).add(fromTheTarget);
      sun.target.updateMatrixWorld();
    },
    dispose: () => sun.dispose(),
  };
}

const WALL_DISTANCE = 26;
// How fast a wall comes and goes.
const FADING = 5;
// As wide as the logo is on its canvas, in the units of the scene.
const WALL_WIDTH = 16;

/** Where a wall stands behind what the camera looks at, and how much of the width of the screen it takes. */
export interface Framing {
  /** In the units of the scene, from the middle of the screen, at the distance of the wall. */
  x: number;
  y: number;
  share: number;
}

/** The logo of a brand, giant, far behind the pile, which comes when its box is in view on a wide screen or opens. */
export function createWall(print: Texture) {
  const material = new MeshBasicMaterial({
    map: print,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  });
  const wall = new Mesh(new PlaneGeometry(WALL_WIDTH, WALL_WIDTH * (5 / 16)), material);
  wall.renderOrder = -5;
  wall.visible = false;
  return {
    wall,
    /** Fades towards an opacity. Returns whether it is still fading. */
    fade: (
      camera: PerspectiveCamera,
      { opacity, framing, elapsed }: { opacity: number; framing: Framing; elapsed: number },
    ) => {
      const now = MathUtils.damp(material.opacity, opacity, FADING, elapsed);
      material.opacity = Math.abs(now - opacity) < 0.002 ? opacity : now;
      wall.visible = material.opacity > 0.004;
      if (wall.visible) placeWall(wall, { camera, framing });
      return material.opacity !== opacity;
    },
    dispose: () => {
      print.dispose();
      disposeMesh(wall);
    },
  };
}

/** Half the height of the screen, at the distance of the walls, in the units of the scene. */
export function halfHeightAtTheWalls(camera: PerspectiveCamera): number {
  return Math.tan((camera.fov * Math.PI) / 360) * WALL_DISTANCE;
}

/** Facing the camera. */
function placeWall(wall: Mesh, { camera, framing }: { camera: PerspectiveCamera; framing: Framing }) {
  const width = 2 * halfHeightAtTheWalls(camera) * camera.aspect;
  wall.quaternion.copy(camera.quaternion);
  wall.scale.setScalar(Math.min(1.5, (width * framing.share) / WALL_WIDTH));
  wall.position.set(framing.x, framing.y, -WALL_DISTANCE).applyMatrix4(camera.matrixWorld);
}

function disposeMesh({ geometry, material }: Mesh) {
  geometry.dispose();
  [material].flat().forEach((part) => part.dispose());
}
