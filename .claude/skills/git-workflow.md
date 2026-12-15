# Git workflow

## Absolute rule

**No co-author in commits.** Never add `Co-Authored-By: Claude ...` or equivalent. Commits carry only Rémy's signature.

## Commit message format

Strict **Conventional Commits**:

```
<type>: <short description in French, imperative>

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

- Present imperative, in **French**: `feat: limiter les envois sur l'API de contact`
- No trailing period
- Under 70 characters

### Body

- Answers **why**, not what (the diff shows the what).
- Free format, blank line between header and body.
- Bullet list for multiple bumps or distinct points.

### Example

```
fix: afficher le bon fil d'ariane sur les routes imbriquées

isKnown comparait le segment seul (/fun-stats) à VALID_PATHS au lieu du
chemin complet (/projects/fun-stats) : toute route à deux niveaux ou plus
tombait en 404. Comparaison sur le chemin et test de non-régression.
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
- Title = commit format (a human must be able to skim it, in French).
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
