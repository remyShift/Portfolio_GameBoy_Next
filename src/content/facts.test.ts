import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PROJECTS } from './facts';

const PUBLIC_DIRECTORY = join(process.cwd(), 'public');
const projects = Object.entries(PROJECTS);

describe('the facts of the projects', () => {
  it.each(projects)('point to an image that exists for %s, when it has one', (_, { image }) => {
    expect(image === undefined || existsSync(join(PUBLIC_DIRECTORY, image))).toBe(true);
  });
});
