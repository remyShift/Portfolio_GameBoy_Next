import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getTrackForPathname } from './pageTracks';
import { VALID_PATHS } from './validPaths';

describe('the music of a page', () => {
  it.each(VALID_PATHS)('%s has a track that exists', (pathname) => {
    const track = getTrackForPathname(pathname);
    expect(track && existsSync(join(process.cwd(), 'public', track))).toBe(true);
  });

  it('changes from one page to the next', () => {
    const tracks = VALID_PATHS.map(getTrackForPathname);
    expect(new Set(tracks).size).toBe(VALID_PATHS.length);
  });

  it('is the same with a slash at the end', () => {
    expect(getTrackForPathname('/about/')).toBe(getTrackForPathname('/about'));
  });

  it('stops on a page that does not exist', () => {
    expect(getTrackForPathname('/nope')).toBeNull();
  });
});
