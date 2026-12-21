// PostToolUse hook on Edit|Write|MultiEdit: lints the file Claude just changed, so a clean code
// violation comes back to Claude right away instead of at `pnpm lint` or in CI (ADR 0005).
// Exit code 2 feeds stderr back to Claude, for violations and for an ESLint that could not run;
// a clean file lets the edit through silently.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { extname, isAbsolute, join, relative, sep } from 'node:path';

const FEEDBACK_EXIT_CODE = 2;
const ESLINT_FOUND_ERRORS = 1;
const STALE_SUPPRESSIONS = /suppressions left that do not occur anymore/;
const LINTED_EXTENSIONS = new Set(['.ts', '.tsx', '.mts', '.js', '.mjs']);
const BASELINE_NOTE =
  'Once a file goes past its baseline count for a rule, ESLint lists every violation of that rule in it: ' +
  'fix the ones this edit introduced, the others are frozen in eslint-suppressions.json.';

const WORKTREES = join('.claude', 'worktrees');

const event = JSON.parse(readFileSync(0, 'utf8'));
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const checkoutDir = findCheckout(event.cwd ?? projectDir);
const editedFile = event.tool_input?.file_path;

if (editedFile && isLintedFile(editedFile)) {
  const feedback = lint(relative(checkoutDir, editedFile));
  if (feedback) giveFeedback(feedback);
}

// Claude Code gives the main folder as the project, even to a session that works in one of its
// worktrees. Each has its own baseline, so a file is only linted by the checkout of the session.
function findCheckout(sessionDir) {
  const [worktree] = relative(join(projectDir, WORKTREES), sessionDir).split(sep);
  return worktree && worktree !== '..' ? join(projectDir, WORKTREES, worktree) : projectDir;
}

function isLintedFile(file) {
  const path = relative(checkoutDir, file);
  const isInCheckout = !path.startsWith('..') && !isAbsolute(path) && !path.startsWith(join(WORKTREES, sep));
  return isInCheckout && LINTED_EXTENSIONS.has(extname(file));
}

function lint(path) {
  const eslint = join(checkoutDir, 'node_modules', '.bin', 'eslint');
  try {
    execFileSync(eslint, ['--no-warn-ignored', path], { cwd: checkoutDir, encoding: 'utf8', stdio: 'pipe' });
    return '';
  } catch (failure) {
    return describeFailure(failure);
  }
}

function describeFailure(failure) {
  const output = `${failure.stdout ?? ''}${failure.stderr ?? ''}`.trim();
  if (!output) {
    return `ESLint did not run on this file (${failure.code ?? failure.message}): run pnpm install, then pnpm lint.`;
  }
  if (STALE_SUPPRESSIONS.test(output)) {
    return 'This edit fixed violations frozen in the baseline: run pnpm exec eslint . --prune-suppressions and keep the smaller eslint-suppressions.json.';
  }
  if (failure.status === ESLINT_FOUND_ERRORS) {
    return `ESLint flags this change (clean code rules, CLAUDE.md, "Code"). ${BASELINE_NOTE}\n${output}`;
  }
  return `ESLint could not lint this file (exit code ${failure.status}): the cause below is not a clean code rule.\n${output}`;
}

function giveFeedback(feedback) {
  process.stderr.write(`${feedback}\n`);
  process.exit(FEEDBACK_EXIT_CODE);
}
