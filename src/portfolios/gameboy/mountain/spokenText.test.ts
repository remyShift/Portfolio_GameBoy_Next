import { describe, expect, it } from 'vitest';
import { mountainCopyIn } from './copy';
import type { MountainScreen, View } from './mountainScreen';
import { spokenTextOf } from './spokenText';

const COPY = mountainCopyIn('en');
const heard = (place: MountainScreen['place'], view: View) => spokenTextOf({ place, view }, COPY);

describe('what a screen reader says of the screen, which is a picture', () => {
  it('is the place where the climber stands', () => {
    expect(heard('camp', { kind: 'trail' })).toBe('The camp. Volvic, my cat, naps by my tent.');
    expect(heard('tent', { kind: 'trail' })).toBe('Who I am');
    expect(heard('talk', { kind: 'trail' })).toBe('2026, Speaker at Lyon Craft');
  });

  it('is the title and the text when reading starts', () => {
    const text = heard('spash', { kind: 'reading', page: 0 });

    expect(text).toContain('Developer at Spash. 01 / 2025 - 06 / 2025. Spash films padel matches');
  });

  it('is only the rest of the text on the next pages', () => {
    const text = heard('spash', { kind: 'reading', page: 1 });

    expect(text).not.toContain('Developer at Spash');
    expect(text).toContain('my colleagues were building.');
  });

  it('tells on the last page what A does there', () => {
    const lastPage = COPY.entries.talk.pages.length - 1;

    expect(heard('talk', { kind: 'reading', page: 0 })).not.toMatch(/A: video$/);
    expect(heard('talk', { kind: 'reading', page: lastPage })).toMatch(/A: video$/);
    expect(heard('radio', { kind: 'reading', page: 0 })).toMatch(/A: write$/);
    expect(heard('summit', { kind: 'reading', page: 0 })).toMatch(/A: close$/);
  });

  it('is only that the address is copied, once it is', () => {
    expect(heard('radio', { kind: 'reading', page: 0, isAddressCopied: true })).toBe('address copied');
  });

  it('is the choice in a list, in small letters that are not spelled out', () => {
    expect(heard('camp', { kind: 'menu', choice: 'about', isMusicOn: true })).toBe('Menu: about me');
    expect(heard('camp', { kind: 'projects', choice: 'kasten' })).toBe('Projects: Kasten');
  });

  it('tells whether the music is on', () => {
    expect(heard('camp', { kind: 'menu', choice: 'music', isMusicOn: true })).toBe('Menu: music: on');
    expect(heard('camp', { kind: 'menu', choice: 'music', isMusicOn: false })).toBe('Menu: music: off');
  });
});
