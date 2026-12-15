import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Button } from '../buttons';
import type { ShownProject } from '../mountain/mountainScreen';
import { type Cartridges, createCartridges } from './cartridges';
import { TITLE_SCREEN } from './projectScreen';

const LONG_ENOUGH_TO_LAND = 10;

describe('the cartridges played with the buttons', () => {
  let cartridges: Cartridges;
  const onOpenLink = vi.fn<(project: ShownProject) => void>();

  beforeEach(() => {
    onOpenLink.mockReset();
    cartridges = createCartridges((project) => ({ pageCount: 2, hasLink: project === 'kasten' }));
    cartridges.onOpenLink(onOpenLink);
  });

  const insert = (project: ShownProject) => {
    cartridges.pressCartridge(project);
    cartridges.advance(LONG_ENOUGH_TO_LAND);
  };
  const press = (...pressed: Button[]) =>
    pressed.forEach((button) => cartridges.pressButton({ button, isRepeated: false }));

  it('shows a project on its title once its cartridge is in', () => {
    cartridges.pressCartridge('kasten');
    expect(cartridges.screen.get()).toBeNull();

    cartridges.advance(LONG_ENOUGH_TO_LAND);
    expect(cartridges.screen.get()).toEqual({ project: 'kasten', view: TITLE_SCREEN });
  });

  it('shows nothing any more as soon as the cartridge goes out', () => {
    insert('kasten');
    press('a', 'b');

    expect(cartridges.screen.get()).toBeNull();
    expect(cartridges.deck.get().wanted).toBeNull();
  });

  it('starts each project on its title, even one already read', () => {
    insert('kasten');
    press('a', 'a');
    insert('enigma');
    expect(cartridges.screen.get()).toEqual({ project: 'enigma', view: TITLE_SCREEN });

    insert('kasten');
    expect(cartridges.screen.get()).toEqual({ project: 'kasten', view: TITLE_SCREEN });
  });

  it('opens the link of the project shown', () => {
    insert('kasten');
    press('right', 'a');

    expect(onOpenLink).toHaveBeenCalledExactlyOnceWith('kasten');
    expect(cartridges.deck.get().wanted).toBe('kasten');
  });

  it('takes the cartridge out after the last page of a project without a link', () => {
    insert('enigma');
    press('a', 'a', 'a');

    expect(onOpenLink).not.toHaveBeenCalled();
    expect(cartridges.deck.get().wanted).toBeNull();
  });

  it('only answers to B while the cartridge flies', () => {
    cartridges.pressCartridge('kasten');
    press('a');
    expect(cartridges.deck.get().wanted).toBe('kasten');

    press('b');
    expect(cartridges.deck.get().wanted).toBeNull();
  });

  it('turns one page for a direction held down', () => {
    insert('kasten');
    press('a');
    cartridges.pressButton({ button: 'right', isRepeated: false });
    cartridges.pressButton({ button: 'left', isRepeated: true });

    expect(cartridges.screen.get()?.view).toEqual({ kind: 'reading', page: 1 });
  });
});
