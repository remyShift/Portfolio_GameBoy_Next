// PreToolUse hook on Bash: a pull request opened or given a new body with gh must fill the
// repository's .github/PULL_REQUEST_TEMPLATE.md. The required headings are the template's `## `
// lines, except those marked (optional), so the guard follows the template when it changes.
// The body comes from a file (--body-file <path>): an inline body or a heredoc goes through shell
// quoting, which has published escaped backticks. A PR body never goes through git (gh calls the
// GitHub API), so no git hook can check it.
// Exit code 2 blocks the tool call and feeds stderr back to Claude.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';

const BLOCKING_EXIT_CODE = 2;
const TEMPLATE_PATH = '.github/PULL_REQUEST_TEMPLATE.md';
const HEADING = /^##[ \t]+(.+?)[ \t]*$/gm;
const OPTIONAL_HEADING = /\(optional\)/i;

// A heredoc is cut out of the command before it is split into words, so its text, quotes and all,
// cannot be mistaken for shell syntax.
const HEREDOC =
  /<<-?[ \t]*(['"]?)([A-Za-z_]\w*)\1(?<restOfLine>[^\n]*)\n(?:(?![ \t]*\2[ \t]*(?:\n|$))[^\n]*\n)*[ \t]*\2[ \t]*(?=\n|$)/g;
const SUBSTITUTION = String.raw`\$\((?:[^()]|\([^()]*\))*\)`;
const SINGLE_QUOTED = "'[^']*'";
const DOUBLE_QUOTED = String.raw`"(?:[^"\\$]|\\[\s\S]|${SUBSTITUTION}|\$(?!\())*"`;
const WORD_PART = `${SINGLE_QUOTED}|${DOUBLE_QUOTED}|${SUBSTITUTION}|\\\\[\\s\\S]|\\$(?!\\()|[^\\s'"\\\\;&|()<>$]`;
const WORD = new RegExp(`(?:${WORD_PART})+`, 'y');
const QUOTED_PART = new RegExp(`${SINGLE_QUOTED}|${DOUBLE_QUOTED}|\\\\[\\s\\S]`, 'g');
const SEPARATOR = /&&|\|\||[;&|()\n]/y;
// The commands a substitution runs, `$(...)` or backticks: `PR_URL=$(gh pr create ...)` runs gh too.
const SUBSTITUTED_COMMANDS = new RegExp(String.raw`\$\(((?:[^()]|\([^()]*\))*)\)|` + '`([^`]*)`', 'g');
// Single quotes and escapes make a substitution plain text; double quotes do not, except for the
// escapes inside them (`\$(` and an escaped backtick).
const ESCAPE = /\\[\s\S]/g;
const LITERAL_TEXT = new RegExp(`${ESCAPE.source}|${DOUBLE_QUOTED}|${SINGLE_QUOTED}`, 'g');
const BACKTICK = '`';
const DOLLAR_PARENTHESIS = '$(';
const LINE_CONTINUATION = /\\\n/g;

const ENV_ASSIGNMENT = /^[A-Za-z_]\w*=/;
// The gh pr subcommands that set a body, by what they do: `gh pr new` is an alias of `gh pr create`.
const PULL_REQUEST_ACTIONS = { create: 'create', new: 'create', edit: 'edit' };
const REPO_FLAG = /^(-R|--repo)$/;
const REPO_FLAG_WITH_VALUE = /^(-R.|--repo=)/;
const LONG_BODY_FLAG = /^(--body|--body-file)(?:=([\s\S]*))?$/;
// gh also takes a short flag's value attached to it: -bText, -b=Text, -Fpath.
const SHORT_BODY_FLAG = /^-([bF])=?([\s\S]*)$/;
const BODY_FILE_FLAG = '--body-file';
const LONG_NAME_OF = { b: '--body', F: BODY_FILE_FLAG };
// The flags of gh pr create and edit whose value is the next argument, so `--title "-Fix"` is a title.
const FLAGS_WITH_A_VALUE = new Set([
  '-a',
  '--assignee',
  '--attach',
  '-B',
  '--base',
  '-b',
  '--body',
  '-F',
  BODY_FILE_FLAG,
  '-H',
  '--head',
  '-l',
  '--label',
  '-m',
  '--milestone',
  '-p',
  '--project',
  '--recover',
  '-r',
  '--reviewer',
  '-T',
  '--template',
  '-t',
  '--title',
  '--add-assignee',
  '--add-label',
  '--add-project',
  '--add-reviewer',
  '--remove-assignee',
  '--remove-label',
  '--remove-project',
  '--remove-reviewer',
  '-R',
  '--repo',
]);
const DIRECTORY_CHANGES = new Set(['cd', 'pushd']);
const STDIN = '-';
const PASS_A_BODY_FILE =
  'Write the body to a file with the Write tool and pass it with --body-file <path>: ' +
  'an inline body or a heredoc goes through shell quoting, which has published escaped backticks.';

const event = JSON.parse(readFileSync(0, 'utf8'));
const command = event.tool_input?.command ?? '';
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const workingDir = event.cwd ?? process.cwd();
const templateFile = join(projectDir, TEMPLATE_PATH);

if (event.tool_name === 'Bash' && existsSync(templateFile)) {
  const requiredHeadings = readRequiredHeadings(readFileSync(templateFile, 'utf8'));
  for (const pullRequest of findPullRequestCommands(command)) guardPullRequest(pullRequest, requiredHeadings);
}

function readRequiredHeadings(template) {
  return headingsOf(template).filter((heading) => !OPTIONAL_HEADING.test(heading));
}

function headingsOf(markdown) {
  return [...markdown.matchAll(HEADING)].map((match) => match[1]);
}

function guardPullRequest(pullRequest, requiredHeadings) {
  const { body, problem } = readBody(pullRequest);
  if (problem) block(problem);
  if (body === undefined) return;
  const present = new Set(headingsOf(body));
  const missing = requiredHeadings.filter((heading) => !present.has(heading));
  if (missing.length > 0) {
    block(`This PR body misses headings of ${TEMPLATE_PATH}: ${missing.map((heading) => `## ${heading}`).join(', ')}.`);
  }
}

// Returns { body } to check, { problem } to refuse, or {} when the command leaves the body alone.
function readBody({ subcommand, args, earlierCommands }) {
  const flag = findBodyFlag(args);
  if (!flag) return subcommand === 'create' ? { problem: `This PR has no body. ${PASS_A_BODY_FILE}` } : {};
  if (flag.name !== BODY_FILE_FLAG || flag.value === STDIN || !flag.value) {
    return { problem: `This PR body is passed inline. ${PASS_A_BODY_FILE}` };
  }
  return checkBodyFile(expandPath(flag.value), earlierCommands);
}

function findBodyFlag(args) {
  let flag;
  for (let index = 0; index < args.length; index += 1) {
    flag = readBodyFlag(args[index], args[index + 1]) ?? flag;
    if (FLAGS_WITH_A_VALUE.has(args[index])) index += 1;
  }
  return flag;
}

function readBodyFlag(arg, nextArg) {
  const long = LONG_BODY_FLAG.exec(arg);
  if (long) return { name: long[1], value: long[2] ?? nextArg ?? '' };
  const short = SHORT_BODY_FLAG.exec(arg);
  if (short) return { name: LONG_NAME_OF[short[1]], value: short[2] || (nextArg ?? '') };
  return undefined;
}

// The guard runs before the command, so it reads the body file as it is now: refused when an earlier
// command could move to another directory or change the file (a redirection, tee, cp, mv...) first.
function checkBodyFile(path, earlierCommands) {
  if (!isAbsolute(path) && earlierCommands.some(([program]) => DIRECTORY_CHANGES.has(program))) {
    return { problem: 'This command changes directory before gh: pass the body file as an absolute path.' };
  }
  const file = resolve(workingDir, path);
  if (earlierCommands.flat().some((word) => resolve(workingDir, expandPath(word)) === file)) {
    return { problem: `This command names the body file before gh, which may change it first. ${PASS_A_BODY_FILE}` };
  }
  return readBodyFile(file);
}

function readBodyFile(file) {
  try {
    return { body: readFileSync(file, 'utf8') };
  } catch {
    return { problem: `The guard cannot read the PR body file ${file}.` };
  }
}

function expandPath(path) {
  return path
    .replace(/^~(?=\/)/, homedir())
    .replace(/\$\{?(\w+)\}?/g, (variable, name) => process.env[name] ?? variable);
}

// Splits the command into simple commands and keeps the `gh pr create` and `gh pr edit` ones.
function findPullRequestCommands(shellCommand) {
  const withoutHeredocs = shellCommand.replace(HEREDOC, (...match) => match.at(-1).restOfLine);
  return findInCommandLine(withoutHeredocs.replace(LINE_CONTINUATION, ' '), []);
}

// A gh run by a substitution comes after the simple commands before the one that holds the
// substitution, so they count as its earlier commands too.
function findInCommandLine(commandLine, outerCommands) {
  const simpleCommands = splitCommands(commandLine);
  const commandsBefore = (index) => [...outerCommands, ...simpleCommands.slice(0, index).map(({ words }) => words)];
  const pullRequests = simpleCommands.flatMap(({ words }, index) => {
    const pullRequest = parsePullRequestCommand(words);
    return pullRequest ? [{ ...pullRequest, earlierCommands: commandsBefore(index) }] : [];
  });
  const substituted = substitutionsOf(commandLine).flatMap(({ text, offset }) => {
    const holder = simpleCommands.findLastIndex(({ start }) => start <= offset);
    return findInCommandLine(text, commandsBefore(holder));
  });
  return [...pullRequests, ...substituted];
}

// Matches on a copy where literal text is blanked out, then reads the substitution from the
// original at the same place, quotes and all.
function substitutionsOf(commandLine) {
  const masked = commandLine.replace(LITERAL_TEXT, (part) =>
    part.startsWith('"') ? part.replace(ESCAPE, blank) : blank(part),
  );
  return [...masked.matchAll(SUBSTITUTED_COMMANDS)].map((match) => {
    const opening = match[1] === undefined ? BACKTICK : DOLLAR_PARENTHESIS;
    const start = match.index + opening.length;
    return { text: commandLine.slice(start, start + (match[1] ?? match[2]).length), offset: match.index };
  });
}

function blank(text) {
  return ' '.repeat(text.length);
}

function splitCommands(shellCommand) {
  const simpleCommands = [{ start: 0, words: [] }];
  let position = 0;
  while (position < shellCommand.length) {
    const token = readToken(shellCommand, position);
    if (token.word !== undefined) simpleCommands.at(-1).words.push(unquote(token.word));
    if (token.separator) simpleCommands.push({ start: token.end, words: [] });
    position = token.end;
  }
  return simpleCommands;
}

function readToken(shellCommand, position) {
  WORD.lastIndex = position;
  const word = WORD.exec(shellCommand);
  if (word) return { word: word[0], end: WORD.lastIndex };
  SEPARATOR.lastIndex = position;
  const separator = SEPARATOR.exec(shellCommand);
  if (separator) return { separator: separator[0], end: SEPARATOR.lastIndex };
  return { end: position + 1 };
}

function unquote(word) {
  return word.replace(QUOTED_PART, (part) => {
    if (part.startsWith("'")) return part.slice(1, -1);
    if (part.startsWith('"')) return part.slice(1, -1).replace(/\\(["\\$`\n])/g, '$1');
    return part.slice(1);
  });
}

function parsePullRequestCommand(words) {
  const commandWords = words.slice(words.findIndex((word) => !ENV_ASSIGNMENT.test(word)));
  if (commandWords[0] !== 'gh') return undefined;
  const [group, ...afterGroup] = withoutLeadingRepoFlag(commandWords.slice(1));
  const [subcommand, ...args] = withoutLeadingRepoFlag(afterGroup);
  if (group !== 'pr' || !Object.hasOwn(PULL_REQUEST_ACTIONS, subcommand)) return undefined;
  return { subcommand: PULL_REQUEST_ACTIONS[subcommand], args };
}

// gh takes --repo before `pr` and before the subcommand; after the subcommand, findBodyFlag skips its value.
function withoutLeadingRepoFlag(words) {
  const [first, ...rest] = words;
  if (REPO_FLAG.test(first)) return withoutLeadingRepoFlag(rest.slice(1));
  return REPO_FLAG_WITH_VALUE.test(first) ? withoutLeadingRepoFlag(rest) : words;
}

function block(reason) {
  process.stderr.write(
    `${reason} Fill every required section of ${templateFile} (write "None" for one that does not apply), ` +
      'keep its headings exactly as written, and retry.\n',
  );
  process.exit(BLOCKING_EXIT_CODE);
}
