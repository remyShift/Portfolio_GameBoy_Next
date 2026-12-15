# One repository holds every portfolio, each in a sealed folder

The site is becoming several portfolios: the same projects and the same career, told in a different world each time, with its own layout, navigation, typefaces and copy. They all live in this repository, one folder per portfolio, and no portfolio imports from another. Each one has its own root layout, so its CSS and fonts never reach the others: Next.js reloads the whole page when a visitor goes from one root layout to another, which is what keeps them apart. What they share (facts about the projects, the contact route, the choice of the portfolio) sits outside those folders.

## Considered Options

- **One repository per portfolio and a last one for the wheel:** rejected. It means as many CI setups, deployments and dependency updates as portfolios, and the facts and the contact form copied or published as a package. Next.js also expects each app behind one domain to own distinct paths, while every portfolio answers on `/projects`.
- **A monorepo with one app per portfolio:** rejected for now. It keeps the routing problem above and adds tooling, for an isolation the root layouts already give.

## Consequences

- The GameBoy has to move into its own folder first: today the root layout loads its fonts, cursor and sounds for the whole site.
- The boundary is checked by a lint rule, not by good will.
- All portfolios share one stack. One that needed another framework could still be moved out later.
- With several root layouts, the global 404 page has no layout to inherit from and needs its own.
