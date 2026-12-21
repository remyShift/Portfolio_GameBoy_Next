import type { Vector2 } from 'three';
import { type Chance, createChance } from '../chance';
import type { Lettering } from '../lettering';
import { createPainter, type Painter, print } from '../painter';

/** The size of the glass of a door, in pixels. */
const WIDTH = 320;
const HEIGHT = 512;
/** In pixels, with how much of the fog each one takes away: a finger clears its middle more than its sides. */
const STROKES = [
  { width: 78, strength: 0.35 },
  { width: 58, strength: 0.8 },
];
// How much of the fog comes back each time.
const RETURNING = 0.06;
// In widths of the glass: a drop runs down about once each time a hand goes that far.
const DISTANCE_OF_A_DROP = 0.8;

/** The glass of a door, whose fog is painted rather than computed. A hand takes some of it away. */
export function createFoggedGlass(colour: string) {
  const chance = createChance(17);
  const fog = print([WIDTH, HEIGHT], (painter) => paintFog(painter, colour, chance));
  const texture = print([WIDTH, HEIGHT], (painter) => painter.lay(fog.image));
  const painter = createPainter(texture.image);

  return {
    texture,
    /** Fogs it all again, with a few words that a finger wrote there. */
    greet: (words: string, { finger }: Lettering) => {
      painter.clear([0, 0, WIDTH, HEIGHT]);
      painter.lay(fog.image);
      const written = { font: finger(88), at: [WIDTH / 2, 96] as [number, number], within: 230 };
      painter.erase(() => painter.write(words, { ...written, colour: '#000' }), 0.8);
      // Why: the glass is still wet there, and the words could not be read in front of something pale.
      painter.write(words, { ...written, colour: 'rgba(38,52,48,.45)' });
      texture.needsUpdate = true;
    },
    /** A hand goes from a point to another. Returns how far it went, in widths of the glass. */
    wipe: (from: Vector2, to: Vector2): number => {
      const [start, end] = [pixelOf(from), pixelOf(to)];
      const distance = Math.hypot(end.x - start.x, end.y - start.y) / WIDTH;
      for (const { width, strength } of STROKES) eraseLine(painter, [start, end], { width, strength });
      if (chance(0, 1) < distance / DISTANCE_OF_A_DROP) {
        const fallen = { x: end.x + 2, y: end.y + chance(50, 140) };
        eraseLine(painter, [end, fallen], { width: 4, strength: 0.6 });
      }
      texture.needsUpdate = true;
      return distance;
    },
    thicken: () => {
      painter.lay(fog.image, RETURNING);
      texture.needsUpdate = true;
    },
    dispose: () => fog.dispose(),
  };
}

export type FoggedGlass = ReturnType<typeof createFoggedGlass>;

interface Pixel {
  x: number;
  y: number;
}

/** A picture starts at its top, and what is drawn on the glass at its bottom. */
function pixelOf({ x, y }: Vector2): Pixel {
  return { x: x * WIDTH, y: (1 - y) * HEIGHT };
}

function eraseLine(
  painter: Painter,
  [from, to]: [Pixel, Pixel],
  { width, strength }: { width: number; strength: number },
) {
  painter.erase(
    () =>
      painter.stroke({ colour: '#000', width }, (path) => {
        path.moveTo(from.x, from.y);
        // Why: a line that goes nowhere is not drawn, and a first touch has to leave its mark.
        path.lineTo(to.x, to.y + 0.1);
      }),
    strength,
  );
}

// Where the products are behind the glass, as [x, y, how far their colour spreads].
const BEHIND_THE_GLASS = [
  [160, 262, 150],
  [70, 420, 90],
  [160, 425, 90],
  [250, 420, 90],
  [160, 80, 110],
] as const;

/** A pale veil, with the colour of the products blurred in it, and drops. */
function paintFog(painter: Painter, colour: string, chance: Chance) {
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
    painter.disc(`rgba(255,255,255,${chance(0, 0.35)})`, [chance(0, WIDTH), chance(0, HEIGHT)], chance(0.2, 2.4));
}
