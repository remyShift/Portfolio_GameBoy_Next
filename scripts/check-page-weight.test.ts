// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const script = fileURLToPath(new URL('./check-page-weight.mjs', import.meta.url));
const KILOBYTE = 1000;

describe('the weight of the pages', () => {
  let project: string;

  beforeEach(() => void (project = mkdtempSync(join(tmpdir(), 'portfolio-build-'))));
  afterEach(() => rmSync(project, { recursive: true, force: true }));

  function write(path: string, content: string | Buffer) {
    const file = join(project, '.next', path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }

  /** A build of one page, whose scene comes after it. Its scripts are noise, which does not compress. */
  function build({ page, scene }: { page: number; scene: number }) {
    write('static/chunks/page.js', randomBytes(page * KILOBYTE));
    write('static/chunks/scene.js', randomBytes(scene * KILOBYTE));
    write('app-path-routes-manifest.json', JSON.stringify({ '/(some-portfolio)/[locale]/page': '/[locale]' }));
    write(
      'diagnostics/route-bundle-stats.json',
      JSON.stringify([{ route: '/[locale]', firstLoadChunkPaths: ['.next/static/chunks/page.js'] }]),
    );
    write(
      'server/app/(some-portfolio)/[locale]/page/react-loadable-manifest.json',
      JSON.stringify({ 1: { id: 1, files: ['static/chunks/scene.js', 'static/chunks/page.js'] } }),
    );
  }

  const check = () => spawnSync(process.execPath, [script], { cwd: project, encoding: 'utf8' });

  it('counts the scene that comes after the page, and what they share once', () => {
    build({ page: 100, scene: 200 });

    const { status, stdout } = check();
    expect(stdout).toContain('300 kB  /[locale]');
    expect(status).toBe(0);
  });

  it('is refused over the limit, with the name of the page', () => {
    build({ page: 100, scene: 400 });

    const { status, stderr } = check();
    expect(stderr).toContain('/[locale]');
    expect(status).toBe(1);
  });

  it('is refused when the build has nothing to weigh', () => {
    build({ page: 1, scene: 1 });
    write('diagnostics/route-bundle-stats.json', '[]');

    expect(check().status).toBe(1);
  });
});
