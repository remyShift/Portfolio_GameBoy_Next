# The domain is built with TDD and scenes are checked by eye

Everything the site decides is built with TDD: red, green, refactor, in short cycles where each test asks for the next bit of design. TDD is the way the code gets written, not a rule about which file comes first. Writing a batch of tests and then the code that satisfies them skips the part that matters, the refactoring and what it reveals about the design.

The domain is what stays true whatever the portfolio looks like: which portfolio a visitor gets and when the wheel turns, the projects and the career in both languages, the rules of the contact form, and the state behind a scene (what a GameBoy button does on each screen, which floor the character is on, what the till prints). It is plain TypeScript, with no React and no three.js. A scene reads that state, draws it, and sends back what the visitor did.

How a scene looks and moves is checked by eye. This replaces the rule of 13 July 2026, under which features shipped without tests.

## Considered Options

- **Keeping tests optional:** rejected. The site is about to be taken apart and joined by other portfolios, with much of the code written by an agent.
- **An end-to-end suite in the browser:** rejected. This is mostly front end, soon in 3D: such a suite would be slow, break on every visual change, and say little about what matters. Comparing pages with the live site by hand, when a refactor must change nothing, does that job.
- **A coverage target:** rejected. It rewards tests that assert nothing.

## Consequences

- The contact form named above left with the GameBoy drawn in CSS, on 16 December 2026: visitors write by email.
- A decision found inside a component or a render loop moves to the domain before it grows.
- Presentational components, shaders, cameras and animations have no tests of their own.
- The tests run in seconds, so they can run at each step of a cycle.
- A change is done when lint, formatting, types, tests and build pass, and when the review by Claude finds nothing important. These checks arrive one pull request at a time: `CLAUDE.md` lists those that exist today.
