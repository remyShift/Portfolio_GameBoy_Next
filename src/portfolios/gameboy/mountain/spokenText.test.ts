import { describe, expect, it } from 'vitest';
import { mountainCopyIn } from './copy';
import type { MountainScreen, View } from './mountainScreen';
import { spokenTextOf } from './spokenText';

const COPY = mountainCopyIn('en');
const heard = (place: MountainScreen['place'], view: View) => spokenTextOf({ place, view }, COPY);

describe('what a screen reader says of the screen, which is a picture', () => {
  it('is the place where the climber stands', () => {
    expect(heard('camp', { kind: 'trail' })).toBe('The camp');
    expect(heard('tent', { kind: 'trail' })).toBe('About me');
    expect(heard('talk', { kind: 'trail' })).toBe('2026, Speaker, Lyon Craft 2026');
  });

  it('is the title and the text when reading starts', () => {
    const text = heard('spash', { kind: 'reading', page: 0 });

    expect(text).toContain('Developer, Spash. 01 / 2025 - 06 / 2025. 6-month mission: building a debugging tool');
  });

  it('is only the rest of the text on the next pages', () => {
    const text = heard('spash', { kind: 'reading', page: 1 });

    expect(text).not.toContain('Developer, Spash');
    expect(text).toContain('Docker.');
  });

  it('tells on the last page what A does there', () => {
    const lastPage = COPY.entries.talk.pages.length - 1;

    expect(heard('talk', { kind: 'reading', page: 0 })).not.toMatch(/A: video$/);
    expect(heard('talk', { kind: 'reading', page: lastPage })).toMatch(/A: video$/);
    expect(heard('radio', { kind: 'reading', page: 0 })).toMatch(/A: write$/);
    expect(heard('maximo', { kind: 'reading', page: 0 })).toMatch(/A: close$/);
  });

  it('is the choice in a list, in small letters that are not spelled out', () => {
    expect(heard('camp', { kind: 'menu', choice: 'about' })).toBe('Menu: about me');
    expect(heard('camp', { kind: 'projects', choice: 'kasten' })).toBe('Projects: Kasten');
  });
});
