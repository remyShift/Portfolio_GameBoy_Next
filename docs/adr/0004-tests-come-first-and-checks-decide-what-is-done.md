# Tests come first and checks decide what is done

New code comes with its tests, written first. This replaces the rule of 13 July 2026, under which features shipped without any: it fitted a single finished site, not one about to be taken apart and joined by four others, with much of the code written by an agent. A change is done when every check passes, and the bar is the one of [Kasten](https://github.com/remyShift/kasten): lint, formatting, types, unit tests, end-to-end tests, and an automatic review by Claude that finds nothing important.

## Considered Options

- **Keeping tests optional:** rejected. Moving the GameBoy into its own folder touches almost every file and must change nothing on screen, which nobody can check by eye on every page, language and device.
- **A coverage target:** rejected. It rewards tests that assert nothing.

## Consequences

- The checks arrive one pull request at a time. `CLAUDE.md` lists those that exist today.
- The current site gets end-to-end tests before it is moved.
- A 3D scene is hard to assert on, so its logic has to live apart from its rendering.
