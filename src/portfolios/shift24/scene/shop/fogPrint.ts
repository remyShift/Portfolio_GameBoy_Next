import { createChance } from '../chance';
import type { Painter } from '../painter';

/** The size of the glass of a door, in pixels. */
export const GLASS: [number, number] = [320, 512];

// Where the products are behind the glass, as [x, y, how far their colour spreads].
const BEHIND_THE_GLASS = [
  [160, 262, 150],
  [70, 420, 90],
  [160, 425, 90],
  [250, 420, 90],
  [160, 80, 110],
] as const;

/** Fog is painted rather than computed: a pale veil, with the colour of the products blurred in it, and drops. */
export function paintFog(painter: Painter, colour: string) {
  const [width, height] = GLASS;
  const chance = createChance(17);
  painter.cover('rgba(222,229,227,.975)');
  for (const [x, y, reach] of BEHIND_THE_GLASS)
    painter.cover(
      painter.around(
        [x, y],
        [0, reach],
        [
          [0, `${colour}40`],
          [1, `${colour}00`],
        ],
      ),
    );
  for (let drop = 0; drop < 700; drop++)
    painter.disc(`rgba(255,255,255,${chance(0, 0.35)})`, [chance(0, width), chance(0, height)], chance(0.2, 2.4));
}
