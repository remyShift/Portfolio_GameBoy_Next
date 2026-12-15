# Git workflow

## Absolute rule

**No co-author in commits.** Never add `Co-Authored-By: Claude ...` or equivalent. Commits carry only Rémy's signature.

## Commit message format

Strict **Conventional Commits**:

```
<type>: <short description in English, imperative>

<optional body — why, not what>
```

### Allowed types

- `feat:` new user-facing feature
- `fix:` bug fix
- `refactor:` reorganisation with no behavior change
- `chore:` maintenance task (deps, config, CI)
- `test:` tests only
- `style:` visual/CSS/formatting change
- `docs:` documentation

### Description

- Present imperative, in **English**: `feat: limit submissions to the contact API`
- No trailing period
- Under 70 characters

### Body

- Answers **why**, not what (the diff shows the what).
- Free format, blank line between header and body.
- Bullet list for multiple bumps or distinct points.

### Example

```
fix: show the right breadcrumb on nested routes

isKnown compared the segment alone (/fun-stats) with VALID_PATHS instead of
the full path (/projects/fun-stats): every route two levels deep or more
fell into a 404. Compare the path, and add a regression test.
```

## Branches

Naming: `<type>/<short-kebab-case>`

```
feat/boot-animation
fix/breadcrumb-nested
refactor/code-cleanup
chore/deps-bump-react-19
test/vitest-setup
```

## PRs

- **One PR = one coherent plan step.** No mixing 5 workstreams.
- Title = commit format (a human must be able to skim it, in English).
- Description follows `.github/PULL_REQUEST_TEMPLATE.md`, every section filled except the optional one.
- **Stack when the previous PR is not merged**, branch from `main` otherwise. Check with `gh pr list --json number,state,mergedAt`.
- After the previous PR merges, retarget the base: `gh pr edit <n> --base main`.

## Commits = atomic

One commit = one coherent, buildable, testable change.

- No "WIP", "fix typo previous commit" — squash or amend before push.
- No giant commit mixing refactor + feat — split them.
- Every commit passes `pnpm build` and `pnpm test`. A broken commit mid-branch makes bisect painful.

## Risky actions = confirmation required

Never:

- `git push --force` on `main`
- `git reset --hard` without checking state first
- `git rebase -i` on an already-pushed shared commit
- `rm -rf` on a git folder without checking `git status`

For rebases onto main on a pushed branch, use `git push --force-with-lease` only (never bare `--force`).

## Pre-commit hooks

This project has no pre-commit hook yet. Until it does, run the checks listed in `CLAUDE.md` by hand before a commit.
