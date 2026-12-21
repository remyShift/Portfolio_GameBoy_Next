import {
  type BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  type Material,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  BoxGeometry,
  type Vector3,
} from 'three';
import { contextOf, paint, printTexture } from '@/scene/canvases';
import { MEASURED_STEPS, monthOf } from '../gaugeCursor';
import { STEEL } from '../looks';

const PLATE_WIDTH = 2.4;
const PLATE_LENGTH = 5.6;
// The scale, in the pixels of its canvas: from 2020 to 2027, a mark for each month.
const SCALE = { width: 900, height: 2100, foot: 420, months: 84 };
// In the same pixels: the length of the plate without a mark, under the first one and over the last.
const UNGRADUATED = 560;
const MONTHS_IN_A_YEAR = 12;

/** The steel gauge that shoe shops use to measure a foot, graduated in years. It lies at the foot of the pile. */
export function createGauge(figureFamilies: string) {
  const steel = new MeshStandardMaterial({ color: STEEL, metalness: 0.95, roughness: 0.24 });
  const red = new MeshStandardMaterial({ color: '#ff3b25', roughness: 0.35 });
  const scale = new MeshStandardMaterial({ map: printScale(figureFamilies), roughness: 0.42, metalness: 0.2 });
  const gauge = new Group();
  gauge.position.set(-0.35, 0, 5.4);
  gauge.rotation.y = 0.1;
  const plate = partOf(new PlaneGeometry(PLATE_WIDTH, PLATE_LENGTH).rotateX(-Math.PI / 2), scale, [0, 0.134, 0]);
  plate.castShadow = false;
  const cursor = cursorOf(steel, red);
  gauge.add(partOf(frameOf(), steel, [0, 0.03, 0]), plate, partOf(heelCupOf(), steel, [-0.32, 0.64, 1.72]), cursor);
  return {
    root: gauge,
    /** Its scale, where a tap takes the cursor. */
    plate,
    /** Puts the cursor at a month since January 2020. */
    measure: (month: number) => {
      cursor.position.z = alongTheScale(month);
    },
    /** The month under a point of the scale, in the scene. */
    monthAt: (point: Vector3) => monthAlong(gauge.worldToLocal(point.clone()).z),
    dispose: () => {
      gauge.traverse((part) => {
        if (part instanceof Mesh) part.geometry.dispose();
      });
      scale.map?.dispose();
      [steel, red, scale].forEach((material) => material.dispose());
    },
  };
}

function partOf(geometry: BufferGeometry, material: Material, [x, y, z]: [number, number, number]): Mesh {
  const part = new Mesh(geometry, material);
  part.position.set(x, y, z);
  part.castShadow = true;
  part.receiveShadow = true;
  return part;
}

/** The plate of steel, its corners rounded. */
function frameOf(): BufferGeometry {
  const [radius, right, top] = [0.22, PLATE_WIDTH / 2 + 0.08, PLATE_LENGTH / 2 + 0.08];
  const outline = new Shape();
  outline.moveTo(-right + radius, -top);
  outline.lineTo(right - radius, -top);
  outline.quadraticCurveTo(right, -top, right, -top + radius);
  outline.lineTo(right, top - radius);
  outline.quadraticCurveTo(right, top, right - radius, top);
  outline.lineTo(-right + radius, top);
  outline.quadraticCurveTo(-right, top, -right, top - radius);
  outline.lineTo(-right, -top + radius);
  outline.quadraticCurveTo(-right, -top, -right + radius, -top);
  const options = { depth: 0.07, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 };
  return new ExtrudeGeometry(outline, options).rotateX(-Math.PI / 2);
}

/** Where the heel goes. */
function heelCupOf(): BufferGeometry {
  const cup = new Shape();
  cup.absarc(0, 0, 0.78, Math.PI, 0, true);
  cup.lineTo(0.66, 0);
  cup.absarc(0, 0, 0.66, 0, Math.PI, false);
  const options = { depth: 0.5, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 40 };
  return new ExtrudeGeometry(cup, options).rotateX(Math.PI / 2);
}

/** The bar that slides along the scale, with its red knob and its pointer, at the first step of the career. */
function cursorOf(steel: Material, red: Material): Group {
  const slide = new Group();
  const pointer = partOf(new ConeGeometry(0.11, 0.34, 4), red, [PLATE_WIDTH / 2 - 0.66, 0.19, 0]);
  pointer.rotation.set(0, Math.PI / 4, -Math.PI / 2, 'ZYX');
  slide.add(
    partOf(new BoxGeometry(PLATE_WIDTH - 0.5, 0.07, 0.2), steel, [-0.38, 0.19, 0]),
    partOf(new CylinderGeometry(0.16, 0.16, 0.16, 40), red, [-PLATE_WIDTH / 2 - 0.02, 0.27, 0]),
    pointer,
  );
  slide.position.z = alongTheScale(monthOf(MEASURED_STEPS[0]));
  return slide;
}

/** Where a month is on the plate, from its back. */
function alongTheScale(months: number): number {
  const { height, foot, months: all } = SCALE;
  return PLATE_LENGTH / 2 - ((foot + (months * (height - UNGRADUATED)) / all) / height) * PLATE_LENGTH;
}

/** The month at a place of the plate, from its back. */
function monthAlong(z: number): number {
  const { height, foot, months: all } = SCALE;
  return ((((PLATE_LENGTH / 2 - z) / PLATE_LENGTH) * height - foot) * all) / (height - UNGRADUATED);
}

const SCALE_INK = '#e9e6df';

/** The years in place of the sizes, and the outline of a foot. */
function printScale(figureFamilies: string) {
  return printTexture(SCALE, (canvas) => {
    const { width, height } = canvas;
    paint(canvas, '#17181b');
    const context = contextOf(canvas);
    context.strokeStyle = SCALE_INK;
    context.fillStyle = SCALE_INK;
    context.lineWidth = 7;
    const foot = footOf(height);
    context.stroke(foot);
    context.globalAlpha = 0.07;
    context.fill(foot);
    context.globalAlpha = 1;
    context.font = `64px ${figureFamilies}`;
    for (let month = 0; month <= SCALE.months; month += 1) drawMarkOf(context, { month, width, height });
    const top = heightOf(SCALE.months, height);
    context.fillRect(width - 254, top, 6, heightOf(0, height) - top);
  });
}

function heightOf(month: number, height: number): number {
  return height - SCALE.foot - (month * (height - UNGRADUATED)) / SCALE.months;
}

function drawMarkOf(
  context: CanvasRenderingContext2D,
  { month, width, height }: { month: number; width: number; height: number },
) {
  const y = heightOf(month, height);
  const isYear = month % MONTHS_IN_A_YEAR === 0;
  const length = month % 3 ? 34 : 62;
  context.fillRect(width - 250, y - (isYear ? 4 : 2), isYear ? 110 : length, isYear ? 8 : 4);
  if (isYear) context.fillText(String(20 + month / MONTHS_IN_A_YEAR), width - 118, y + 23);
}

function footOf(height: number): Path2D {
  const foot = new Path2D();
  foot.moveTo(330, height - 130);
  foot.bezierCurveTo(180, height - 130, 190, height - 420, 215, height - 700);
  foot.bezierCurveTo(240, height - 1050, 150, height - 1200, 165, height - 1480);
  foot.bezierCurveTo(180, height - 1760, 290, height - 1840, 400, height - 1800);
  foot.bezierCurveTo(540, height - 1750, 610, height - 1560, 600, height - 1330);
  foot.bezierCurveTo(590, height - 1060, 490, height - 900, 480, height - 640);
  foot.bezierCurveTo(475, height - 380, 480, height - 130, 330, height - 130);
  return foot;
}
