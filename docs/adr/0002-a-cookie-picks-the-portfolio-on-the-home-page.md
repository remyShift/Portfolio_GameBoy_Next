# A cookie picks the portfolio on the home page and inner URLs belong to the simple version

Each portfolio chooses its own pages. The only one it has to answer on is the home page: the 3D GameBoy, for instance, holds its projects, career and contact on that single address. `/projects`, `/about` and `/contact`, and the same under `/fr`, belong to the simple version, the plain pages shared by every portfolio. They are what search engines and shared links get, whatever the visitor was shown. The pages that are retired, and the inner pages the current portfolio does not have, redirect to the home page. Any other unknown address stays a 404, on a page that links to the home page.

A cookie holds the portfolio the wheel picked, and `src/proxy.ts` rewrites the home page to it after next-intl has settled the language. Without the cookie the GameBoy answers. A `?portfolio=` parameter forces one, to share a given portfolio. Changing portfolio reloads the page, so nothing of the previous one is left behind. None of this is built before the second portfolio exists.

The wheel turns on the first visit to the home page and when the home page is reloaded. It never stands in front of an inner page. A browser gives a page no way to tell a hard refresh from a normal one, and phones have none, so any reload of the home page counts.

This replaces the first version of this decision, where every portfolio answered on the same URLs. It forced the same pages on worlds that have no use for them.

## Considered Options

- **The same pages in every portfolio:** rejected. A village, a building or a pile of boxes has its own way of showing projects, and copying a list of pages into each would flatten them.
- **One URL per portfolio** (`/gameboy/projects`): rejected. The same content on several URLs competes with itself in search results, and the current URLs would need redirects.
- **Choosing in the browser:** rejected. The visitor would see one portfolio flash before another, and every portfolio would be downloaded.

## Consequences

- The simple version has to be ready before the 3D GameBoy takes the home page: the inner URLs depend on it.
- `/settings` and `/projects/fun-stats` are retired: they redirect to the home page, in the same language.
- A mistyped address is never answered by the home page with a success: search engines would index it as a copy of `/`. The 404 page of ADR 0001 is still needed.
- A shared link to the home page may show another portfolio than the sender saw, unless it carries the parameter.
- The internal routes must not be reachable or indexed on their own.
- Pages are rendered on demand today, because the root layout asks for the locale before it is set. Serving them as static pages is part of the move to one root layout per portfolio.
