import { describe, expect, it } from 'vitest';
import type { Button } from './buttons';
import { createGameBoy } from './gameBoy';
import { mountainCopyIn } from './mountain/copy';

describe('the buttons of the console', () => {
  const press = ({ buttons }: ReturnType<typeof createGameBoy>, button: Button) => {
    buttons.hold('finger', button);
    buttons.release('finger');
  };

  it('play on the screen', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));

    press(gameBoy, 'down');

    expect(gameBoy.mountain.screen.get().place).toBe('kasten');
  });

  it('do nothing on a screen that is off, until it lights up again', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));

    press(gameBoy, 'light');
    press(gameBoy, 'down');
    expect(gameBoy.mountain.screen.get().place).toBe('camp');

    press(gameBoy, 'light');
    press(gameBoy, 'down');
    expect(gameBoy.mountain.screen.get().place).toBe('kasten');
  });
});
