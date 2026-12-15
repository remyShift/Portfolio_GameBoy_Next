// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const guard = fileURLToPath(new URL('./guard-lint-baseline.mjs', import.meta.url));
const BLOCKED = 2;
const ALLOWED = 0;

function exitCodeFor(event: object): number | null {
  return spawnSync(process.execPath, [guard], { input: JSON.stringify(event), encoding: 'utf8' }).status;
}
const runCommand = (command: string) => exitCodeFor({ tool_name: 'Bash', tool_input: { command } });
const editFile = (filePath: string) => exitCodeFor({ tool_name: 'Edit', tool_input: { file_path: filePath } });

describe('the lint baseline guard', () => {
  it.each([
    'pnpm exec eslint --suppress-all',
    'npx eslint src --suppress-rule id-length',
    "sed -i '' 's/3/5/' eslint.config.mjs",
    "perl -pi -e 's/3/5/' eslint.config.mjs",
    'cat other.mjs > eslint.config.mjs',
    "echo '{}' >> eslint-suppressions.json",
    'echo x | tee eslint-suppressions.json',
    'cp /tmp/x.json eslint-suppressions.json',
    'rm eslint-suppressions.json',
    'git rm eslint-suppressions.json',
    "node -e \"require('fs').writeFileSync('eslint.config.mjs', '')\"",
  ])('blocks a command that suppresses violations or rewrites the rules: %s', (command) => {
    expect(runCommand(command)).toBe(BLOCKED);
  });

  it.each([
    'pnpm exec eslint --prune-suppressions',
    'pnpm lint',
    'cat eslint.config.mjs 2>/dev/null',
    "sed -n '1,20p' eslint.config.mjs",
    'grep -n "rm " eslint.config.mjs',
    'git rm --cached eslint-suppressions.json',
    'git diff eslint-suppressions.json && git add eslint.config.mjs eslint-suppressions.json',
    'grep -c count eslint-suppressions.json > /tmp/count.txt',
  ])('lets a read, a prune or a commit through: %s', (command) => {
    expect(runCommand(command)).toBe(ALLOWED);
  });

  it('blocks edits to the rules and the baseline, and only to them', () => {
    expect(editFile('/repo/eslint.config.mjs')).toBe(BLOCKED);
    expect(editFile('/repo/eslint-suppressions.json')).toBe(BLOCKED);
    expect(editFile('/repo/src/proxy.ts')).toBe(ALLOWED);
  });
});
