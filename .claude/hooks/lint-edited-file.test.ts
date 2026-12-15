// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const hook = fileURLToPath(new URL('./lint-edited-file.mjs', import.meta.url));
const repository = fileURLToPath(new URL('../..', import.meta.url));
// Inside the repository so ESLint lints it with the real config; ignored by git.
const probes = join(repository, 'test-results', 'hook-probes');
const ESLINT_RUN = { timeout: 30_000 };

function runHook(filePath: string, projectDir = repository) {
  return spawnSync(process.execPath, [hook], {
    input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: filePath } }),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir },
  });
}

function writeProbe(name: string, content: string): string {
  mkdirSync(probes, { recursive: true });
  const file = join(probes, name);
  writeFileSync(file, content);
  return file;
}

describe('the edited file lint hook', () => {
  afterEach(() => rmSync(probes, { recursive: true, force: true }));

  it('sends the violations of a new file back to Claude', ESLINT_RUN, () => {
    const result = runHook(
      writeProbe(
        'flag.ts',
        'export function notify(order: string, urgent: boolean) {\n  return urgent ? order : "";\n}\n',
      ),
    );
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('ESLint flags this change');
    expect(result.stderr).toContain('Flag argument');
  });

  it('lets a clean file through silently', ESLINT_RUN, () => {
    const result = runHook(writeProbe('clean.ts', 'export const greeting = "hello";\n'));
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
  });

  it('leaves files ESLint does not lint, and files outside the project, alone', () => {
    expect(runHook(join(repository, 'README.md')).status).toBe(0);
    expect(runHook(join(tmpdir(), 'elsewhere.ts')).status).toBe(0);
  });

  it('says so when ESLint cannot run, instead of letting the edit through', () => {
    const project = mkdtempSync(join(tmpdir(), 'portfolio-no-install-'));
    try {
      writeFileSync(join(project, 'file.ts'), 'export const value = 1;\n');
      const result = runHook(join(project, 'file.ts'), project);
      expect(result.status).toBe(2);
      expect(result.stderr).toContain('ESLint did not run');
    } finally {
      rmSync(project, { recursive: true, force: true });
    }
  });
});
