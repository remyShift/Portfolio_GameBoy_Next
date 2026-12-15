import { describe, expect, it } from 'vitest';
import { mountainCopyIn } from '../mountain/copy';
import type { ShownProject } from '../mountain/mountainScreen';
import type { ProjectView } from './projectScreen';
import { spokenProjectOf } from './spokenProject';

const COPY = mountainCopyIn('en');
const heard = (project: ShownProject, view: ProjectView) => spokenProjectOf({ project, view }, COPY);

describe('what a screen reader says of a project', () => {
  it('is its name, what it is made of, and what A does', () => {
    expect(heard('kasten', { kind: 'title', choice: 'read' })).toBe('Kasten. Next.js, React, TypeScript. A: read');
    expect(heard('kasten', { kind: 'title', choice: 'link' })).toBe('Kasten. Next.js, React, TypeScript. A: code');
  });

  it('is the text of the page, then what A does', () => {
    const text = heard('enigma', { kind: 'reading', page: 0 });

    expect(text).toContain('An adventure game on Pico-8');
    expect(text).toMatch(/A: next$/);
  });

  it('tells on the last page where the link goes, or that the cartridge goes out', () => {
    const lastPageOf = (project: ShownProject) =>
      heard(project, { kind: 'reading', page: COPY.cartridges[project].length - 1 });

    expect(lastPageOf('enigma')).toMatch(/A: play$/);
    expect(lastPageOf('kicksfolio')).toMatch(/A: close$/);
  });
});
