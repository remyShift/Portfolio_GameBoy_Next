import { Group, type Mesh, type MeshStandardMaterial, SphereGeometry } from 'three';
import { addMesh, cylinder, rounded, standard, type Thing } from './parts';

const VIOLET = '#3a1d9e';
const ROWS = ['#ff5a4d', '#ffd52e', '#3be0a8', '#58b6ff'];
/** A beat of 16 steps for each row of pads: x where it plays. */
const BEATS = ['x...x...x...x...', '....x.......x..x', 'x.x.x.x.x.x.x.x.', '..x....x..x....x'];
const STEPS = 16;
const STEPS_BY_SECOND = 7.2;

interface Pad {
  pad: Mesh;
  light: MeshStandardMaterial;
  row: number;
  column: number;
}

/** A drum machine whose pads light up with the beat, and two sticks that play it. */
export function createDrumnLearn(): Thing {
  const group = new Group();
  const machine = new Group();
  machine.rotation.x = 0.72;
  machine.position.set(0, 0.78, 0);
  group.add(machine);
  addMesh(machine, { geometry: rounded([1.9, 0.26, 1.9], 0.09), material: standard(VIOLET, { roughness: 0.4 }) });
  addMesh(machine, {
    geometry: rounded([1.78, 0.03, 1.78], 0.015),
    material: standard('#2b1478', { roughness: 0.6 }),
    at: [0, 0.13, 0],
  });
  const pads = addPads(machine);
  const knobs = [0, 1, 2].map((index) => addKnob(machine, index));
  const lights = addLights(machine);
  const sides = [-1, 1];
  const sticks = sides.map((side) => addStick(group, side));
  return {
    group,
    tick: (time) => {
      const beat = time * STEPS_BY_SECOND;
      const step = Math.floor(beat) % STEPS;
      pads.forEach((pad) => hit(pad, { step, fading: beat % 1 }));
      lights.forEach((light, index) =>
        Object.assign(light, { emissiveIntensity: Math.floor(step / 4) === index ? 1.2 : 0.05 }),
      );
      knobs.forEach((knob, index) => knob.rotation.set(0, Math.sin(time * 0.8 + index * 2) * 1.2, 0));
      sticks.forEach((stick, index) =>
        stick.rotation.set(-0.42 - Math.abs(Math.sin(time * 5.65 + index * 1.57)) * 0.3, sides[index]! * 0.95, 0),
      );
    },
  };
}

/** Which bar of the beat plays. */
function addLights(machine: Group): MeshStandardMaterial[] {
  return [0, 1, 2, 3].map((index) => {
    const light = standard('#ffd52e', { emissive: '#ffd52e' });
    const at: [number, number, number] = [0.42 + index * 0.14, 0.15, -0.74];
    addMesh(machine, { geometry: rounded([0.1, 0.03, 0.1], 0.01), material: light, at });
    return light;
  });
}

function addPads(machine: Group): Pad[] {
  return ROWS.flatMap((colour, row) =>
    [0, 1, 2, 3].map((column) => {
      const light = standard(colour, { emissive: colour, emissiveIntensity: 0, roughness: 0.45 });
      const at: [number, number, number] = [-0.62 + column * 0.41, 0.18, -0.36 + row * 0.4];
      return {
        pad: addMesh(machine, { geometry: rounded([0.36, 0.12, 0.36], 0.05), material: light, at }),
        light,
        row,
        column,
      };
    }),
  );
}

/** A pad lights up and sinks when its row plays on its column, then fades. */
function hit({ pad, light, row, column }: Pad, { step, fading }: { step: number; fading: number }) {
  const isPlayed = step % 4 === column && BEATS[row]?.[step] === 'x';
  const strength = isPlayed ? 1 - fading : 0;
  Object.assign(light, { emissiveIntensity: strength * 1.1 });
  pad.position.setY(0.18 - strength * 0.05);
}

function addKnob(machine: Group, index: number): Group {
  const knob = new Group();
  knob.position.set(-0.6 + index * 0.34, 0.2, -0.74);
  addMesh(knob, { geometry: cylinder([0.1, 0.115, 0.13]), material: standard('#f4f0ff', { roughness: 0.3 }) });
  addMesh(knob, { geometry: rounded([0.022, 0.02, 0.09], 0.005), material: standard(VIOLET), at: [0, 0.07, -0.04] });
  machine.add(knob);
  return knob;
}

/** Held above the machine, one on each side, its tip towards the pads. */
function addStick(group: Group, side: number): Group {
  const wood = standard('#e9b877', { roughness: 0.55 });
  const pivot = new Group();
  pivot.position.set(side * 1.1, 1.75, 0.9);
  const stick = new Group();
  pivot.add(stick);
  const rod = addMesh(stick, { geometry: cylinder([0.035, 0.05, 1.5], 20), material: wood, at: [0, 0, 0.7] });
  rod.rotation.x = Math.PI / 2;
  addMesh(stick, { geometry: new SphereGeometry(0.065, 20, 16), material: wood, at: [0, 0, -0.07] });
  pivot.rotation.set(-0.5, side * 0.95, 0);
  group.add(pivot);
  return pivot;
}
