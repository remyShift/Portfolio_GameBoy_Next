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

  it.each(projects)('point to a video and a poster that exist for %s, when it has one', (_, { video }) => {
    const files = video ? [video.file, video.poster] : [];

    expect(files.filter((file) => !existsSync(join(PUBLIC_DIRECTORY, file)))).toEqual([]);
  });
});
