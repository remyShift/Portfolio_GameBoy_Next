// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

const guard = fileURLToPath(new URL('./guard-pr-body.mjs', import.meta.url));
const BLOCKED = 2;
const ALLOWED = 0;

const TEMPLATE = `## 🧠 tl;dr (too long; didn’t review)

<!-- Summarize this PR in 1–3 sentences. -->

## 📸 Visuals

<!-- Screenshots. -->

## 🧪 How to Test

<!-- How to confirm this works. -->

## ⚠️ Notes / Gotchas (optional)

<!-- Known issues. -->
`;

const FILLED_BODY = `## 🧠 tl;dr (too long; didn’t review)

The settings page saves pinned tabs. It's "quick" to check.

## 📸 Visuals

None, no UI change.

## 🧪 How to Test

Run \`pnpm test\`, then open /settings.
`;

const BODY_WITHOUT_VISUALS = FILLED_BODY.replace('## 📸 Visuals', 'Visuals:');

const project = mkdtempSync(join(tmpdir(), 'guard-pr-body-'));
mkdirSync(join(project, '.github'));
writeFileSync(join(project, '.github', 'PULL_REQUEST_TEMPLATE.md'), TEMPLATE);
writeFileSync(join(project, 'filled.md'), FILLED_BODY);
writeFileSync(join(project, 'partial.md'), BODY_WITHOUT_VISUALS);

afterAll(() => rmSync(project, { recursive: true, force: true }));

function runCommand(command: string, projectDir = project) {
  const event = { tool_name: 'Bash', tool_input: { command }, cwd: projectDir };
  const run = spawnSync(process.execPath, [guard], {
    input: JSON.stringify(event),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir, PR_BODY_DIR: projectDir },
  });
  return { status: run.status, stderr: run.stderr };
}

const heredocBody = (body: string) => `--body "$(cat <<'EOF'\n${body}\nEOF\n)"`;
const singleQuoted = (body: string) => `'${body.replaceAll("'", `'\\''`)}'`;

describe('the PR body guard', () => {
  it.each([
    ['--body-file <path>', 'gh pr create --title t --body-file filled.md'],
    ['-F <absolute path>', `gh pr create --title t -F ${join(project, 'filled.md')}`],
    ['--body-file=<path>', 'gh pr create --title t --body-file=filled.md'],
    ['a path with a variable', 'gh pr create --title t --body-file "$PR_BODY_DIR/filled.md"'],
    ['-F with the path attached', 'gh pr create --title t -Ffilled.md'],
    ['a global --repo flag', 'gh --repo remyShift/Portfolio_GameBoy_Next pr create --title t --body-file filled.md'],
    ['a --repo flag after pr', 'gh pr --repo=remyShift/Portfolio_GameBoy_Next create --title t --body-file filled.md'],
    ['a command chain', 'pnpm lint && gh pr edit 46 --body-file filled.md'],
    ['an absolute path after a cd', `cd sub && gh pr create --title t --body-file ${join(project, 'filled.md')}`],
    ['an earlier command that leaves the file alone', 'git push -u origin x && gh pr create --title t -F filled.md'],
    ['a title that starts with -F', 'gh pr create --body-file filled.md --title "-Fix drawer"'],
    ['a title that starts with -b', 'gh pr edit 46 --body-file filled.md -t "-bump deps"'],
    ['a label that starts with -F', 'gh pr edit 46 -F filled.md --add-label -Flaky'],
    ['a title that starts with -R', 'gh pr create --title "-Rework drawer" --body-file filled.md'],
    [
      'a --repo flag after the subcommand',
      'gh pr create --repo remyShift/Portfolio_GameBoy_Next --title t --body-file filled.md',
    ],
    ['a command substitution', 'PR_URL=$(gh pr create --title t --body-file filled.md) && echo "$PR_URL"'],
    ['the gh pr new alias', 'gh pr new --title t --body-file filled.md'],
  ])('lets a body file that fills every required heading through: %s', (_, command) => {
    expect(runCommand(command).status).toBe(ALLOWED);
  });

  it.each([
    ['--body-file <path>', 'gh pr create --title t --body-file partial.md'],
    ['gh pr edit', 'gh pr edit 46 -F partial.md'],
    ['a command chain', 'pnpm lint && gh pr create --title t --body-file partial.md'],
    ['a -R flag after pr', 'gh pr -R remyShift/Portfolio_GameBoy_Next create --title t --body-file partial.md'],
    ['a command substitution', 'echo "$(gh pr create --title t --body-file partial.md)"'],
  ])('blocks a body file that misses a required heading: %s', (_, command) => {
    expect(runCommand(command).status).toBe(BLOCKED);
  });

  it.each([
    ['a heredoc in --body', `gh pr create --title t ${heredocBody(FILLED_BODY)}`],
    ['a quoted --body', `gh pr create --title t --body ${singleQuoted(FILLED_BODY)}`],
    ['a quoted -b', `gh pr create -t t -b ${singleQuoted(FILLED_BODY)}`],
    ['--body=', `gh pr create --title t --body=${singleQuoted(FILLED_BODY)}`],
    ['$(cat <path>) in --body', 'gh pr create --title t --body "$(cat filled.md)"'],
    ['--body-file - with a heredoc', `gh pr create --title t --body-file - <<'EOF'\n${FILLED_BODY}\nEOF`],
    ['a file piped into --body-file -', 'cat filled.md | gh pr create --title t --body-file -'],
    ['gh pr edit with an inline body', "gh pr edit 46 --body 'Updated summary'"],
    ['-b with the text attached', 'gh pr edit 46 -bNothing'],
    ['-b= with the text attached', 'gh pr edit 46 -b=Nothing'],
    ['a --repo flag after pr', "gh pr --repo remyShift/Portfolio_GameBoy_Next edit 46 --body 'x'"],
    ['a title that starts with -R', 'gh pr edit 46 --title "-Rework drawer" --body \'inline\''],
    ['a command substitution', 'PR_URL=$(gh pr create --title t --body \'free form\') && echo "$PR_URL"'],
    ['a quoted command substitution', 'echo "$(gh pr edit 46 -b x)"'],
    ['a backtick substitution', 'echo `gh pr create --title t --body x`'],
    ['a substitution in double quotes with an apostrophe', 'echo "it\'s $(gh pr edit 46 -b x)"'],
    ['the gh pr new alias', "gh pr new --title t --body 'free form'"],
  ])('blocks a body passed inline, even a filled one: %s', (_, command) => {
    expect(runCommand(command).status).toBe(BLOCKED);
  });

  it.each([
    ['--fill', 'gh pr create --fill'],
    ['no body flag', 'gh pr create --title t --base main'],
    ['a body file that cannot be read', 'gh pr create --title t --body-file missing.md'],
    ['a relative path after a cd, even one that exists here', 'cd sub && gh pr create --title t --body-file filled.md'],
    ['a relative path after a pushd', 'pushd sub; gh pr create --title t -F filled.md'],
    [
      'a heredoc written to the body file first',
      `cat > filled.md <<'EOF' && gh pr create --title t --body-file filled.md\nFree-form body.\nEOF`,
    ],
    [
      'a heredoc written to the body file by its absolute path',
      `cat > ${join(project, 'filled.md')} <<'EOF'\nFree-form body.\nEOF\ngh pr create --title t --body-file filled.md`,
    ],
    ['a redirection to the body file first', "printf 'x' > filled.md; gh pr create --title t --body-file filled.md"],
    ['a tee to the body file first', 'echo x | tee filled.md && gh pr edit 46 -F filled.md'],
    ['a copy onto the body file first', 'cp partial.md filled.md && gh pr create --title t --body-file filled.md'],
    [
      'a copy onto the body file before a substitution',
      'cp partial.md filled.md && PR_URL=$(gh pr create --title t --body-file filled.md)',
    ],
    ['a cd before a substitution', 'cd sub && PR_URL=$(gh pr create --title t --body-file filled.md)'],
    [
      'a heredoc written to the body file before a substitution',
      `cat > filled.md <<'EOF'\nFree-form body.\nEOF\nPR_URL=$(gh pr create --title t --body-file filled.md)`,
    ],
  ])('blocks a pull request whose body it cannot check against the template: %s', (_, command) => {
    expect(runCommand(command).status).toBe(BLOCKED);
  });

  it.each([
    'gh pr edit 46 --add-label claude-review',
    'gh pr view 46 --json body',
    'gh pr list',
    'git commit -m "feat(hooks): guard gh pr create bodies"',
    "git commit -m 'chore: a `gh pr create` needs a body file'",
    "gh pr comment 48 --body 'Run `gh pr edit 46 --body x` to see it refused'",
    "echo '$(gh pr create --body x)'",
    'git commit -m "docs: \\`gh pr create\\` needs a body file"',
    'echo "\\$(gh pr create)"',
    `git commit -F - <<'EOF'\nfeat(hooks): guard PR bodies\n\ngh pr create --body 'x' is refused now.\nEOF`,
    'pnpm test',
  ])('ignores everything but a pull request created or given a new body: %s', (command) => {
    expect(runCommand(command).status).toBe(ALLOWED);
  });

  it('names the missing headings and the template on refusal', () => {
    const { stderr } = runCommand('gh pr create --title t --body-file partial.md');

    expect(stderr).toContain('## 📸 Visuals');
    expect(stderr).not.toContain('## 🧪 How to Test');
    expect(stderr).toContain('.github/PULL_REQUEST_TEMPLATE.md');
  });

  it('asks for a body file when the body is inline', () => {
    expect(runCommand(`gh pr create --title t ${heredocBody(FILLED_BODY)}`).stderr).toContain('--body-file <path>');
  });

  it('asks for an absolute path when the command changes directory before gh', () => {
    expect(runCommand('cd sub && gh pr create --title t --body-file filled.md').stderr).toContain('absolute path');
  });

  it('asks for the Write tool when the command touches the body file before gh', () => {
    expect(runCommand('cp partial.md filled.md && gh pr create --title t -F filled.md').stderr).toContain('Write tool');
  });

  it('reads the required headings from the template, not from a copy', () => {
    const otherProject = mkdtempSync(join(tmpdir(), 'guard-pr-body-other-'));
    mkdirSync(join(otherProject, '.github'));
    writeFileSync(join(otherProject, '.github', 'PULL_REQUEST_TEMPLATE.md'), '## Why\n\n## Risks (optional)\n');
    writeFileSync(join(otherProject, 'why.md'), '## Why\n\nBecause.\n');
    writeFileSync(join(otherProject, 'filled.md'), FILLED_BODY);

    expect(runCommand('gh pr create --title t --body-file why.md', otherProject).status).toBe(ALLOWED);
    expect(runCommand('gh pr create --title t --body-file filled.md', otherProject).status).toBe(BLOCKED);
    rmSync(otherProject, { recursive: true, force: true });
  });

  it('lets everything through in a project without a template', () => {
    const bareProject = mkdtempSync(join(tmpdir(), 'guard-pr-body-bare-'));

    expect(runCommand("gh pr create --title t --body 'Anything'", bareProject).status).toBe(ALLOWED);
    rmSync(bareProject, { recursive: true, force: true });
  });
});
