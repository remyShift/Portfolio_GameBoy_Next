# A cookie picks the portfolio on the home page and the words of each one are in its HTML

Each portfolio chooses its own pages. The only one it has to answer on is the home page: the 3D GameBoy, for instance, holds its projects, career and contact on that single address. There is no simple version of the site, with plain pages shared by every portfolio. Instead, the home page carries the words of its portfolio in its HTML, sent by the server: the same ones as the scene, taken from the same copy, with headings and links. Search engines and screen readers read them there, and they show on the page when a browser cannot draw the scene.

The addresses of the former site, `/projects`, `/projects/fun-stats`, `/about`, `/contact`, `/settings` and `/gameboy-3d`, and the same under `/fr`, redirect to the home page in the same language. Any other unknown address stays a 404, on a page that links to the home page.

A cookie holds the portfolio the wheel picked, and `src/proxy.ts` rewrites the home page to it after next-intl has settled the language. Without the cookie the GameBoy answers. A `?portfolio=` parameter forces one, to share a given portfolio. Changing portfolio reloads the page, so nothing of the previous one is left behind. None of this is built before the second portfolio exists.

The wheel turns on the first visit to the home page and when the home page is reloaded. A browser gives a page no way to tell a hard refresh from a normal one, and phones have none, so any reload of the home page counts.

This is the third version of this decision. In the first, every portfolio answered on the same URLs, which forced the same pages on worlds that have no use for them. In the second, the inner URLs belonged to a simple version, decided against on 16 December 2026.

## Considered Options

- **A simple version, in plain pages, next to the portfolios:** rejected. It is one more site to design and keep up to date, to say what the portfolios already say. What it was for, search engines and browsers without 3D, only needs the words.
- **The same pages in every portfolio:** rejected. A village, a building or a pile of boxes has its own way of showing projects, and copying a list of pages into each would flatten them.
- **One URL per portfolio** (`/gameboy/projects`): rejected. The same content on several URLs competes with itself in search results, and the current URLs would need redirects.
- **Choosing in the browser:** rejected. The visitor would see one portfolio flash before another, and every portfolio would be downloaded.

## Consequences

- The redirects are temporary: a browser keeps a permanent one for good, and a later portfolio may want a page at one of these addresses.
- The words of a portfolio are written once. A scene and the text of its page read the same copy, so neither can fall behind the other.
- While the scene is there, the links of that text are out of the reach of the Tab key: the focus never lands on something that nobody sees.
- A mistyped address is never answered by the home page with a success: search engines would index it as a copy of `/`. The 404 page of ADR 0001 is still needed.
- A shared link to the home page may show another portfolio than the sender saw, unless it carries the parameter.
- The internal routes must not be reachable or indexed on their own.
