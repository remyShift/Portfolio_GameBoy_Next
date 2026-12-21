import {
  ExtrudeGeometry,
  Group,
  MeshBasicMaterial,
  Mesh,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  type Texture,
} from 'three';
import type { Label } from '@/portfolios/sneakers/label';
import { contextOf, paint, printTexture } from '@/scene/canvases';
import { drawBarcode } from '../sticker';
import { addMesh, rounded, standard, type Thing } from './parts';

const PHONE = { width: 0.98, height: 2.02, corner: 0.13 };
const SCREEN_INSET = 0.05;
const LASER = '#ff2a1a';

interface Scanned {
  /** The screen of the app, as the App Store shows it. */
  screenshot: Texture;
  /** On the tag that the phone scans: the one of the box. */
  barcode: Pick<Label, 'reference' | 'bars'>;
  families: string;
}

/** A phone with the app on its screen, above the tag of a box that a red line scans. */
export function createKicksfolio({ screenshot, barcode, families }: Scanned): Thing {
  const group = new Group();
  const phone = addPhone(group, screenshot);
  const { beam, glow } = addTag(group, { barcode, families });
  return {
    group,
    tick: (time) => {
      beam.position.y = Math.sin(time * 2.4) * 0.2 + 0.08;
      glow.position.y = beam.position.y;
      phone.position.y = 1 + Math.sin(time * 1.3) * 0.03;
    },
  };
}

function addPhone(group: Group, screenshot: Texture): Group {
  const phone = new Group();
  phone.position.set(-0.24, 1, -0.1);
  phone.rotation.set(-0.12, 0.26, 0.05);
  group.add(phone);
  const body = new ExtrudeGeometry(roundedRectangle(PHONE), {
    depth: 0.07,
    bevelEnabled: true,
    bevelSize: 0.016,
    bevelThickness: 0.016,
    bevelSegments: 4,
    curveSegments: 14,
  });
  const metal = standard('#1b1c20', { metalness: 0.6, roughness: 0.3 });
  addMesh(phone, { geometry: body, material: metal, at: [0, 0, -0.06] });
  const screen = new Mesh(screenGeometry(), new MeshBasicMaterial({ map: screenshot, toneMapped: false }));
  screen.position.z = 0.029;
  phone.add(screen);
  return phone;
}

/** The tag of the box, and the red line of the laser across it. */
function addTag(group: Group, { barcode, families }: Pick<Scanned, 'barcode' | 'families'>) {
  const tag = new Group();
  tag.position.set(0.52, 0.48, 0.52);
  tag.rotation.set(-0.5, -0.3, -0.08);
  group.add(tag);
  const blank = standard('#fff');
  const printed = standard('#fff', { map: printTag(barcode, families) });
  addMesh(tag, {
    geometry: rounded([1.02, 0.64, 0.03], 0.012),
    material: [blank, blank, blank, blank, printed, blank],
  });
  const beam = laserOf({ height: 0.03, opacity: 1 }, 0.022);
  const glow = laserOf({ height: 0.26, opacity: 0.2 }, 0.02);
  tag.add(beam, glow);
  return { beam, glow };
}

function roundedRectangle({ width, height, corner }: typeof PHONE): Shape {
  const [right, top] = [width / 2, height / 2];
  const shape = new Shape();
  shape.moveTo(-right + corner, -top);
  shape.lineTo(right - corner, -top);
  shape.quadraticCurveTo(right, -top, right, -top + corner);
  shape.lineTo(right, top - corner);
  shape.quadraticCurveTo(right, top, right - corner, top);
  shape.lineTo(-right + corner, top);
  shape.quadraticCurveTo(-right, top, -right, top - corner);
  shape.lineTo(-right, -top + corner);
  shape.quadraticCurveTo(-right, -top, -right + corner, -top);
  return shape;
}

/** The glass, with the screenshot stretched from one corner to the other. */
function screenGeometry(): ShapeGeometry {
  const [width, height] = [PHONE.width - SCREEN_INSET, PHONE.height - SCREEN_INSET];
  const geometry = new ShapeGeometry(roundedRectangle({ width, height, corner: PHONE.corner - 0.02 }), 14);
  const [points, mapping] = [geometry.getAttribute('position'), geometry.getAttribute('uv')];
  for (let index = 0; index < mapping.count; index += 1)
    mapping.setXY(index, points.getX(index) / width + 0.5, points.getY(index) / height + 0.5);
  return geometry;
}

function laserOf({ height, opacity }: { height: number; opacity: number }, depth: number): Mesh {
  const material = new MeshBasicMaterial({
    color: LASER,
    toneMapped: false,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity === 1,
  });
  const laser = new Mesh(new PlaneGeometry(1.04, height), material);
  laser.position.z = depth;
  return laser;
}

function printTag({ reference, bars }: Scanned['barcode'], families: string) {
  return printTexture({ width: 612, height: 384 }, (canvas) => {
    paint(canvas, '#fffdf8');
    drawBarcode(canvas, { bars, x: 44, y: 40, width: canvas.width - 88, height: 220 });
    const context = contextOf(canvas);
    context.fillStyle = '#15130f';
    context.font = `500 52px ${families}`;
    context.textAlign = 'center';
    context.fillText(reference, canvas.width / 2, 330);
  });
}
