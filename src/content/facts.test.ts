import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PROJECTS } from './facts';

const PUBLIC_DIRECTORY = join(process.cwd(), 'public');
const projects = Object.entries(PROJECTS);

describe('the facts of the projects', () => {
  // Why: a screen builds the path of an icon from the stack, so a missing file would only be a silent 404.
  it.each(projects)('have an icon for each stack of %s', (_, { stacks }) => {
    const withoutIcon = stacks.filter(
      (stack) => !existsSync(join(PUBLIC_DIRECTORY, `assets/img/stacks/${stack}.webp`)),
    );

    expect(stacks).not.toHaveLength(0);
    expect(withoutIcon).toEqual([]);
  });

  it.each(projects)('point to an image that exists for %s, when it has one', (_, { image }) => {
    expect(image === undefined || existsSync(join(PUBLIC_DIRECTORY, image))).toBe(true);
  });

  it('leave out what would name the client of the e-commerce mission', () => {
    expect(Object.keys(PROJECTS['e-commerce'])).toEqual(['stacks']);
  });
});
