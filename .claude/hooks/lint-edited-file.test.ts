// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const hook = fileURLToPath(new URL('./lint-edited-file.mjs', import.meta.url));
const repository = fileURLToPath(new URL('../..', import.meta.url));
// Inside the repository so ESLint lints it with the real config; ignored by git.
const PROBES = join('test-results', 'hook-probes');
const probes = join(repository, PROBES);
const ESLINT_RUN = { timeout: 30_000 };
const FLAG_ARGUMENT = 'export function notify(order: string, urgent: boolean) {\n  return urgent ? order : "";\n}\n';

function runHook(filePath: string, { projectDir = repository, sessionDir = projectDir } = {}) {
  return spawnSync(process.execPath, [hook], {
    input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: filePath }, cwd: sessionDir }),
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
    const result = runHook(writeProbe('flag.ts', FLAG_ARGUMENT));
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

  describe('in another folder than this one', () => {
    let project: string;
    let worktree: string;

    beforeEach(() => {
      project = mkdtempSync(join(tmpdir(), 'portfolio-'));
      worktree = join(project, '.claude', 'worktrees', 'some-branch');
      mkdirSync(join(project, '.claude', 'worktrees'), { recursive: true });
      // Why: a checkout of its own, with the real rules and the real ESLint.
      symlinkSync(repository, worktree);
    });

    afterEach(() => rmSync(project, { recursive: true, force: true }));

    it('says so when ESLint cannot run, instead of letting the edit through', () => {
      writeFileSync(join(project, 'file.ts'), 'export const value = 1;\n');
      const result = runHook(join(project, 'file.ts'), { projectDir: project });
      expect(result.status).toBe(2);
      expect(result.stderr).toContain('ESLint did not run');
    });

    it('leaves the worktrees alone when the session is in the main folder', ESLINT_RUN, () => {
      writeProbe('flag.ts', FLAG_ARGUMENT);
      const result = runHook(join(worktree, PROBES, 'flag.ts'), { projectDir: project });
      expect(result.status).toBe(0);
      expect(result.stderr).toBe('');
    });

    // Claude Code gives the main folder as the project, even to a session that works in a worktree.
    it('lints the worktree where the session is, with the ESLint of that worktree', ESLINT_RUN, () => {
      writeProbe('flag.ts', FLAG_ARGUMENT);
      const result = runHook(join(worktree, PROBES, 'flag.ts'), {
        projectDir: project,
        sessionDir: join(worktree, 'src'),
      });
      expect(result.status).toBe(2);
      expect(result.stderr).toContain('Flag argument');
    });
  });
});
