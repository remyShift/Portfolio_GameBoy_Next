// PreToolUse hook on Bash|Edit|Write|MultiEdit: keeps the lint rules and their baseline in the
// owner's hands (ADR 0005). Claude may shrink the baseline with --prune-suppressions; loosening
// a rule or suppressing new violations is the owner's decision.
// Exit code 2 blocks the tool call and feeds stderr back to Claude.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const BLOCKING_EXIT_CODE = 2;
const PROTECTED_FILES = new Set(['eslint.config.mjs', 'eslint-suppressions.json']);
const PROTECTED_NAME = /eslint\.config\.mjs|eslint-suppressions\.json/;
const SUPPRESSING_FLAG = /--suppress-(all|rule)\b/;
// A shell segment that names a protected file and writes to it: a redirection, a command that
// writes files (as the segment's command, so `grep "rm " eslint.config.mjs` stays a read), or Node's fs.
const SHELL_WRITES = [
  />>?\s*["']?[^\s"';&|]*(eslint\.config\.mjs|eslint-suppressions\.json)/,
  /^\s*(sudo\s+)?(sed|perl)\s(.*\s)?-[a-zA-Z]*i/,
  /^\s*(sudo\s+)?(tee|cp|mv|rm|truncate)\s/,
  /^\s*git\s+(rm|mv)\s(?!.*--cached)/,
  /\b(writeFile|appendFile|unlink|rename)(Sync)?\(/,
];
const SHELL_SEPARATOR = /&&|\|\||[;|\n]/;

const { tool_name: toolName, tool_input: toolInput = {} } = JSON.parse(readFileSync(0, 'utf8'));

if (toolName === 'Bash') guardCommand(toolInput.command ?? '');
else guardEditedFile(basename(toolInput.file_path ?? ''));

function guardCommand(command) {
  if (SUPPRESSING_FLAG.test(command)) {
    block("Suppressing lint violations adds to the baseline, which is the owner's decision.");
  }
  if (writesProtectedFile(command)) {
    block('This command writes to the clean code rules or their baseline, which the owner changes.');
  }
}

function writesProtectedFile(command) {
  return command
    .split(SHELL_SEPARATOR)
    .some((segment) => PROTECTED_NAME.test(segment) && SHELL_WRITES.some((write) => write.test(segment)));
}

function guardEditedFile(fileName) {
  if (PROTECTED_FILES.has(fileName)) {
    block(`${fileName} holds the clean code rules or their baseline, which the owner changes.`);
  }
}

function block(reason) {
  process.stderr.write(`${reason} Explain in your answer which rule blocks the change and why (CLAUDE.md, "Code").\n`);
  process.exit(BLOCKING_EXIT_CODE);
}
