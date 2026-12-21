import { Group, MathUtils, PlaneGeometry, TorusGeometry } from 'three';
import { contextOf, paint, printTexture } from '@/scene/canvases';
import { addMesh, rounded, standard, type Thing } from './parts';

const INK = '#3b2413';
const CARD = '#fffaf0';
const TABS = ['#d6452f', '#f3b23c', '#22b59a', '#4d7bff'];
// Why these: they read the same in both languages.
const CARDS = ['Notes', 'Sources', 'Lyon', 'Index', 'Archives', 'Talks', 'Obsidian', 'Zettel', 'Kasten'];

/** A drawer of index cards, of wood and brass, whose cards are leafed through one after the other. */
export function createKasten(families: string): Thing {
  const group = new Group();
  const wood = standard('#8a4b26', { roughness: 0.55 });
  const brass = standard('#e2b04a', { metalness: 0.9, roughness: 0.28 });
  addMesh(group, { geometry: rounded([1.5, 0.08, 1.9]), material: standard('#5f3016'), at: [0, 0.04, 0] });
  for (const side of [-1, 1])
    addMesh(group, { geometry: rounded([0.07, 0.5, 1.9], 0.02), material: wood, at: [side * 0.72, 0.27, 0] });
  addMesh(group, { geometry: rounded([1.5, 0.5, 0.07], 0.02), material: wood, at: [0, 0.27, -0.92] });
  addMesh(group, { geometry: rounded([1.62, 0.74, 0.1]), material: wood, at: [0, 0.36, 0.97] });
  addMesh(group, { geometry: rounded([0.8, 0.3, 0.03], 0.02), material: brass, at: [0, 0.5, 1.03] });
  const plate = standard('#fff6df', { map: printPlate(families) });
  addMesh(group, { geometry: new PlaneGeometry(0.68, 0.2), material: plate, at: [0, 0.5, 1.05] });
  const handle = addMesh(group, {
    geometry: new TorusGeometry(0.11, 0.026, 12, 32, Math.PI),
    material: brass,
    at: [0, 0.24, 1.04],
  });
  handle.rotation.z = Math.PI;
  const cards = CARDS.map((title, index) => addCard(group, { title, index, families }));
  return { group, tick: (time) => leafThrough(cards, time) };
}

function printPlate(families: string) {
  return printTexture({ width: 340, height: 100 }, (canvas) => {
    paint(canvas, '#fff6df');
    const context = contextOf(canvas);
    context.fillStyle = INK;
    context.font = `700 62px ${families}`;
    context.textAlign = 'center';
    context.fillText('A – Z', canvas.width / 2, 72);
  });
}

function addCard(drawer: Group, { title, index, families }: { title: string; index: number; families: string }): Group {
  const tab = TABS[index % TABS.length]!;
  const card = new Group();
  card.position.set(0, 0.1, 0.72 - index * 0.18);
  const edge = standard('#f3e6cf');
  const face = standard('#fff', { map: printCard({ title, tab, families }), roughness: 0.85 });
  addMesh(card, {
    geometry: rounded([1.28, 0.86, 0.022], 0.008),
    material: [edge, edge, edge, edge, face, face],
    at: [0, 0.43, 0],
  });
  addMesh(card, {
    geometry: rounded([0.34, 0.12, 0.022], 0.008),
    material: standard(tab),
    at: [-0.42 + (index % 3) * 0.42, 0.9, 0],
  });
  drawer.add(card);
  return card;
}

function printCard({ title, tab, families }: { title: string; tab: string; families: string }) {
  return printTexture({ width: 520, height: 360 }, (canvas) => {
    const { width, height } = canvas;
    paint(canvas, CARD);
    paint(canvas, tab, { x: 0, y: 0, width, height: 14 });
    const context = contextOf(canvas);
    context.fillStyle = INK;
    context.font = `700 54px ${families}`;
    context.fillText(title, 34, 84);
    context.strokeStyle = '#d9b99a';
    context.lineWidth = 3;
    for (let y = 126; y < height; y += 42) {
      context.beginPath();
      context.moveTo(34, y);
      context.lineTo(width - 34, y);
      context.stroke();
    }
    // Lines of handwriting, each its own length.
    context.globalAlpha = 0.6;
    for (let y = 150; y < 300; y += 42) context.fillRect(38, y, 300 + ((y * 7) % 130), 9);
  });
}

/** One card after the other leans forward and lifts, then they all fall back together. */
function leafThrough(cards: Group[], time: number) {
  const turn = (time * 0.55) % (cards.length + 2);
  const fallingBack = 1 - MathUtils.smoothstep(turn, cards.length, cards.length + 1.6);
  cards.forEach((card, index) => {
    const along = turn - index;
    card.rotation.set(-0.2 + MathUtils.smoothstep(along, 0, 1) * 0.62 * fallingBack, 0, 0);
    card.position.setY(0.1 + Math.sin(MathUtils.clamp(along, 0, 1) * Math.PI) * 0.22);
  });
}
