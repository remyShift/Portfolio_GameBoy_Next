# Clean code rules are enforced over a baseline that only shrinks

The clean code conventions of this repository were written down and checked by nobody. They are now ESLint rules, the ones of [Kasten](https://github.com/remyShift/kasten): function length (40 lines), parameters (3), nesting depth (2), file length (300 lines), cognitive complexity (15), nested ternaries, one-letter and catch-all names, magic numbers, duplicated strings and functions, dead stores, commented-out code, parameter mutation, flag arguments, in-place `sort()` and `reverse()`. Each one is an error, since a warning is ignored by agents and people alike. TypeScript runs with Kasten's strict options and Prettier formats everything.

The 84 violations already there are frozen in `eslint-suppressions.json`, counted per file and per rule. A file that gains one more fails, and a fixed one fails the lint until its entry is removed, so the baseline can only shrink.

Three things differ from Kasten:

- `t`, `x`, `y` and `z` are allowed as names. The first is what next-intl calls its translate function, the others are coordinates.
- Files under a `scene/` folder may hold magic numbers. A scene draws and decides nothing (ADR 0004): a position or an angle has no better name than its value.
- The rules of `@eslint-react` stay, next to those of React Hooks and Next.js.

## Considered Options

- **Fixing every violation first:** rejected. Most of them sit in the audio and boot screen code, which the 3D GameBoy will replace.
- **Allowing magic numbers everywhere:** rejected. In the domain, a bare number hides a rule of the site.

## Consequences

- `eslint.config.mjs` and `eslint-suppressions.json` are in Rémy's hands: loosening a rule or freezing a new violation is his decision.
- After fixing a frozen violation, run `pnpm exec eslint . --prune-suppressions` and keep the smaller baseline in the change.
- Moving or renaming a file drops its entries, so its old violations come back. Moving the routes of the GameBoy into their group (ADR 0001) will meet this.
- TypeScript has no baseline: its errors were all fixed when the options were turned on.
