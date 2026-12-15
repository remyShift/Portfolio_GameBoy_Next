import type { Climber } from '@/portfolios/gameboy/mountain/climber';
import { INK, RED, SUN } from './colors';
import type { Pixels, Point } from './pixels';

const TROUSERS = '#34405a';
const STRIDES_PER_STOP = 8;

export function paintClimber({ fill, figure }: Pixels, [x, y]: Point, { along, aside }: Climber) {
  const isWalking = !Number.isInteger(along) || !Number.isInteger(aside);
  const stride = Math.floor(Math.abs(along + aside) * STRIDES_PER_STOP) % 2;
  const lift = (leg: number) => (isWalking && stride === leg ? 2 : 0);

  figure(
    INK,
    [x, y],
    [
      [-11, -18, 7, 11, '#2c6e63', 2],
      [-5, -7, 4, 7 - lift(0), TROUSERS],
      [1, -7, 4, 7 - lift(1), TROUSERS],
      [-6, -18, 12, 12, RED, 2],
      [-5, -27, 11, 10, '#f2c49b', 2],
      [-6, -30, 13, 6, SUN, 2],
    ],
  );
  fill(INK, [x + 1, y - 22, 1, 2]);
  fill(INK, [x + 4, y - 22, 1, 2]);
  fill(INK, [x + 9, y - 20, 1, 21]);
}
