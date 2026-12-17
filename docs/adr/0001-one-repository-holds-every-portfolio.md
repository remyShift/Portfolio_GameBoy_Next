# One repository holds every portfolio, each in a sealed folder

The site is becoming several portfolios: the same projects and the same career, told in a different world each time, with its own layout, navigation, typefaces and copy. They all live in this repository, one folder per portfolio, and no portfolio imports from another. Each one has its own root layout, so its CSS and fonts never reach the others: Next.js reloads the whole page when a visitor goes from one root layout to another, which is what keeps them apart. What they share (facts about the projects, the contact route, the choice of the portfolio) sits outside those folders.

## Considered Options

- **One repository per portfolio and a last one for the wheel:** rejected. It means as many CI setups, deployments and dependency updates as portfolios, and the facts and the contact form copied or published as a package. Next.js also expects each app behind one domain to own distinct paths, while every portfolio answered on the home page at the time.
- **A monorepo with one app per portfolio:** rejected for now. It keeps the routing problem above and adds tooling, for an isolation the root layouts already give.

## Consequences

- The GameBoy drawn in CSS is not refactored into a folder of its own: a 3D one replaces it. Only its routes and its root layout move, into a route group, because today that layout loads its fonts, cursor and sounds for the whole site. Its components stay where they are until they are deleted. Both were done on 16 December 2026: the 3D GameBoy took the home page, then the code of the other one was deleted, and the contact route with it.
- Two route groups cannot answer on the same URL. The 3D GameBoy is built in production on a hidden address, kept out of search engines, until it takes the home page and the CSS one is removed in one go. Since 17 December 2026, each portfolio has its own address and the home page shows the wheel (ADR 0002).
- The boundary is checked by a lint rule, not by good will.
- All portfolios share one stack. One that needed another framework could still be moved out later.
- With several root layouts, the global 404 page has no layout to inherit from and needs its own.
