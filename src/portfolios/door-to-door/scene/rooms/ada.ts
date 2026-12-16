import type { Sketch, Solid } from '../building/sketch';
import { FOG } from '../drawing/fog';
import { KIDNAPPED_GRANDPA } from '../drawing/goblins';
import { INK } from '../drawing/marks';
import type { Decor } from './decor';
import { block } from './shapes';

/** The maze seen from above, as in the game. Its way out is at the top. */
const PLAN = [
  '######### #',
  '#   #   # #',
  '### # # # #',
  '# #   #   #',
  '# ####### #',
  '#   #     #',
  '### # #####',
  '#   # #   #',
  '# ### # ###',
  '#     #   #',
  '# ####### #',
  '#         #',
  '###########',
];
const SQUARE = { width: 33, height: 34 };
const CORNER = { left: -236, top: 562 };

/** The walls of a line of the plan, each one in a single piece. */
function wallsOn(line: string, row: number): Solid[] {
  const top = CORNER.top - row * SQUARE.height;
  return [...line.matchAll(/#+/g)].map(({ index, 0: wall }) => {
    const left = CORNER.left + index * SQUARE.width;
    const right = left + wall.length * SQUARE.width;
    return block({ left, right, bottom: top - SQUARE.height, top }, [-285, -320], { paint: INK });
  });
}

const MAZE: Sketch = { solids: PLAN.flatMap(wallsOn) };

/** The maze of Enigma in its fog, and the goblins who take the grandpa away. */
export const ADA: Decor = [
  { sketch: MAZE },
  { marks: FOG, x: -190, y: 330, z: -262, scale: 0.7 },
  { marks: FOG, x: 120, y: 236, z: -240, scale: 0.8, facesLeft: true },
  { marks: FOG, x: -10, y: 40, z: -190 },
  { marks: KIDNAPPED_GRANDPA, x: -14, y: 4, z: -80, scale: 0.94 },
];
