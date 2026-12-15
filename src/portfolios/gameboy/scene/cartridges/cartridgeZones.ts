import { type Object3D, Vector3 } from 'three';
import type { Deck } from '@/portfolios/gameboy/cartridges/deck';
import type { Box, CartridgeZones } from '@/portfolios/gameboy/gameBoy';
import type { ShownProject } from '@/portfolios/gameboy/mountain/mountainScreen';
import { boxAround, type View } from '../touchZones';
import { CARTRIDGE_RATIO, type Home } from './homes';

// The middle of what still shows of a cartridge once in its slot, seen from the slot.
const OUT_OF_THE_SLOT = new Vector3(0, 0, -0.6);
const ROOM_IN_THE_SLOT = { width: 1.7, depth: 0.74 };
const HALF_WAY = 0.5;

interface Placed {
  homes: Record<ShownProject, Home>;
  travels: Deck['travels'];
  /** The slot of the console, or nothing when it is turned away. */
  slotInReach: Object3D | null;
}

/** Where each cartridge can be pressed: where it floats, or the slot once it is nearer to it. */
export function cartridgeZonesIn(view: View, { homes, travels, slotInReach }: Placed): CartridgeZones {
  const zoneOf = (project: ShownProject): Box | null => {
    if (travels[project] < HALF_WAY) return boxOfHome(homes[project]);
    return slotInReach && boxAround(slotInReach.localToWorld(OUT_OF_THE_SLOT.clone()), ROOM_IN_THE_SLOT, view);
  };

  return {
    'e-commerce': zoneOf('e-commerce'),
    kasten: zoneOf('kasten'),
    kicksfolio: zoneOf('kicksfolio'),
    'drumn-learn': zoneOf('drumn-learn'),
    enigma: zoneOf('enigma'),
  };
}

function boxOfHome({ x, y, width }: Home): Box {
  const height = width * CARTRIDGE_RATIO;
  return {
    left: Math.round(x - width / 2),
    top: Math.round(y - height / 2),
    width: Math.round(width),
    height: Math.round(height),
  };
}
