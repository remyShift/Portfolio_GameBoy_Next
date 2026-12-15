import { SHOWN_PROJECTS, type ShownProject } from '@/portfolios/gameboy/mountain/mountainScreen';

/** Where a cartridge floats in the view, in pixels: its middle, and how wide it is. */
export interface Home {
  x: number;
  y: number;
  width: number;
}

interface View {
  width: number;
  height: number;
}

/** How tall a cartridge is for its width. */
export const CARTRIDGE_RATIO = 0.75;
// With the room it needs to sway: cut by the edge of the scene, it would show under the clock of an iPhone.
const FLOATING_RATIO = 0.94;
const GAP = 3;

/** Around the console, clear of its buttons: above and below it in a tall view, on both sides in a wide one. */
export function homesIn(view: View): Record<ShownProject, Home> {
  const [top, middle, last, right, lowest] = view.width > view.height ? onTheSides(view) : aboveAndBelow(view);
  return { 'e-commerce': top, kasten: middle, kicksfolio: last, 'drumn-learn': right, enigma: lowest };
}

type Homes = readonly [Home, Home, Home, Home, Home];

// Why: on a phone the console fills the width, and the bars of the browser leave little above it and below. The
// cartridges may then float before the frame of its screen and its lower corners, which have nothing to press.
function aboveAndBelow({ width, height }: View): Homes {
  const consoleWidth = Math.min(width * 0.875, height * 0.575);
  const spare = Math.max((height - consoleWidth * 1.75) / 2, 0);
  const stagger = Math.min(Math.max(spare - 60, 0) * 0.2, 12);
  const size = Math.max(
    Math.min((spare + consoleWidth * 0.105 - 2 * (stagger + GAP)) / FLOATING_RATIO, width * 0.27),
    consoleWidth * 0.19,
  );
  const edge = Math.max((size * FLOATING_RATIO) / 2 + stagger + GAP, spare / 2);
  const reach = (width - size) / 2 - 8;
  const homeAt = (side: number, y: number): Home => ({ x: width / 2 + side * reach, y, width: size });

  return [
    homeAt(-1, edge + stagger),
    homeAt(0, edge - stagger),
    homeAt(1, edge + stagger),
    homeAt(-1, height - edge),
    homeAt(1, height - edge),
  ];
}

function onTheSides({ width, height }: View): Homes {
  const side = width / 2 - height * 0.4;
  const size = Math.min(side * 0.62, height * 0.26, 200);
  const homeAt = (x: number, part: number): Home => ({ x, y: height * part, width: size });

  return [
    homeAt(side * 0.6, 0.2),
    homeAt(side * 0.42, 0.5),
    homeAt(side * 0.6, 0.8),
    homeAt(width - side * 0.5, 0.26),
    // Higher than its neighbour on the left: the invitation to scroll is under it.
    homeAt(width - side * 0.42, 0.6),
  ];
}

/** The homes while the cartridges come in, from 0 for out of the view to 1 for in place. */
export function homesAt(homes: Record<ShownProject, Home>, presence: number, view: View): Record<ShownProject, Home> {
  const away = 1 + (1 - presence) * 1.6;
  const fromMiddle = (position: number, size: number) => size / 2 + (position - size / 2) * away;
  const arriving = { ...homes };
  for (const project of SHOWN_PROJECTS) {
    const { x, y, width } = homes[project];
    arriving[project] = { x: fromMiddle(x, view.width), y: fromMiddle(y, view.height), width };
  }
  return arriving;
}
