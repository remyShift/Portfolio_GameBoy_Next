# A cookie picks the portfolio on the home page and the words of each one are in its HTML

Each portfolio chooses its own pages. The only one it has to answer on is the home page: the 3D GameBoy, for instance, holds its projects, career and contact on that single address. There is no simple version of the site, with plain pages shared by every portfolio. Instead, the home page carries the words of its portfolio in its HTML, sent by the server: the same ones as the scene, taken from the same copy, with headings and links. Search engines and screen readers read them there, and they show on the page when a browser cannot draw the scene.

The addresses of the former site, `/projects`, `/projects/fun-stats`, `/about`, `/contact`, `/settings` and `/gameboy-3d`, and the same under `/fr`, redirect to the home page in the same language. Any other unknown address stays a 404, on a page that links to the home page.

A cookie holds the portfolio that the visitor chose, and `src/proxy.ts` rewrites the home page to it after next-intl has settled the language. Without the cookie, or with one that names no portfolio, a portfolio is drawn. A `?portfolio=` parameter forces one, to share a given portfolio, and is remembered. Changing portfolio reloads the page, so nothing of the previous one is left behind.

On a first visit, without a cookie or a `?portfolio=` link, a wheel turns and draws a portfolio at random, each with the same chance. It spins for 1.5 seconds, then the camera goes into the miniature of the portfolio, which takes one more second. A press anywhere or a key skips it, and leads to the portfolio that was drawn. For a visitor who asked for less motion, the draw is made without the spin. From then on the site opens straight on that portfolio, and a button in each portfolio will start the wheel again. The wheel never turns when the page is reloaded, nor on a `?portfolio=` link: that is the link Rémy sends to recruiters.

The server makes the draw, not the wheel. `src/proxy.ts` picks the portfolio, sets the cookie in the same answer, and shows the page of that portfolio with the wheel over it, from an inner route, `/<portfolio>/wheel`. The wheel only shows a result that is already there. The page loads once: while the wheel turns, what the portfolio needs is downloaded, and it starts when the wheel stops, behind the image of the winner. Its words are in the HTML from the beginning.

The wheel is never in the way. When it cannot be drawn, or has not started three seconds after the request, it goes away and the portfolio is there. A style sheet holds the same limit, for a page whose JavaScript never comes. A browser that refuses cookies gets the GameBoy without the wheel, since each of its visits would be the first one. Without JavaScript, the page leads to the GameBoy and its words.

Search engines only see the GameBoy for now. They come without a cookie and nothing is drawn for a robot that says what it is: the proxy gives it the GameBoy. The robots of social networks get it too, for the image of a link. The page under the wheel has the title, the description, the image and the canonical address of the GameBoy whichever portfolio was drawn, for the robots that do not say what they are. Every portfolio gives the plain home page as its canonical address, and the sitemap only lists that page. The portfolios tell the same career under the same title: indexed together they would compete with each other.

The rules are in `src/lib/portfolioChoice.ts`. A portfolio is one name in its list, and that name is also the folder of its pages.

This is the fifth version of this decision. In the first, every portfolio answered on the same URLs, which forced the same pages on worlds that have no use for them. In the second, the inner URLs belonged to a simple version, decided against on 16 December 2026. In the third, the wheel turned on the first visit and at each reload. Rémy decided against it the same day. In the fourth, it only turned on a button. He changed it that evening: a wheel that is short, can be skipped and turns by itself only once covers part of the loading, instead of adding a wait. That only holds if the draw is made before any portfolio is loaded: a wheel that turned over the GameBoy, then reloaded the page for another one, would add its 1.5 seconds to two loadings.

## Considered Options

- **A simple version, in plain pages, next to the portfolios:** rejected. It is one more site to design and keep up to date, to say what the portfolios already say. What it was for, search engines and browsers without 3D, only needs the words.
- **The same pages in every portfolio:** rejected. A village, a building or a pile of boxes has its own way of showing projects, and copying a list of pages into each would flatten them.
- **One URL per portfolio** (`/gameboy/projects`): rejected. The same content on several URLs competes with itself in search results, and the current URLs would need redirects.
- **Turning the wheel at each reload:** rejected. It stands between a visitor in a hurry and the work, and a browser gives a page no way to tell a hard refresh from a normal one.
- **Sending a shared link to the bare home page once the cookie is set:** rejected. The robots of social networks keep no cookie: they would show the GameBoy for every link.
- **A `noindex` on the other portfolios:** rejected for now. Next to a canonical address that points at the home page, it says two opposite things about the one page that has to stay in search results.
- **A page for the wheel alone, which then loads the portfolio:** rejected. With everything already downloaded, the second page still took 0.5 to 0.8 seconds to show its scene on a simulated phone (16 December 2026), on an empty screen, right after the wheel.
- **Keeping the words of the GameBoy under the wheel whatever was drawn:** rejected. They would be downloaded by every visitor for robots that already get the GameBoy.
- **Choosing in the browser:** rejected. The visitor would see one portfolio flash before another, and every portfolio would be downloaded.

## Consequences

- The redirects are temporary: a browser keeps a permanent one for good, and a later portfolio may want a page at one of these addresses.
- The words of a portfolio are written once. A scene and the text of its page read the same copy, so neither can fall behind the other.
- While the scene is there, the links of that text are out of the reach of the Tab key: the focus never lands on something that nobody sees.
- A mistyped address is never answered by the home page with a success: search engines would index it as a copy of `/`. The 404 page of ADR 0001 is still needed.
- A shared link to the home page may show another portfolio than the sender saw, unless it carries the parameter.
- The address that a shared portfolio gives to social networks (`og:url`) carries the parameter, unlike its canonical address. Some networks read that address again to find the image.
- The GameBoy answers on the route of the home page itself, so nothing is rewritten for a robot. The pages of another portfolio are on an inner route, `/door-to-door`, and those under the wheel on `/gameboy/wheel` and `/door-to-door/wheel`. They redirect to the home page with this portfolio. They cannot be reached or indexed on their own, and the hidden address where one was built keeps working.
- The pages stay static. The proxy runs before the cache of Vercel, which keeps one page for each inner route, and browsers check with the server before they show a page again. Neither can give the portfolio of somebody else, or the previous one after a change.
- The answer to a first visit, or to a link that names a portfolio, is never kept by the browser (`no-store`). Vercel says that a page has not changed without sending the cookie again, so a link opened twice would not be remembered the second time.
- The wheel hides the loading of a portfolio, and lasts longer than it on a good connection: a first visit that watches it to the end gets the portfolio about two seconds later than without it. Skipped at once, it costs 0.2 to 0.3 seconds. On a slow one it never turns, and its download costs 0.4 to 0.7 seconds.
- A page asks for another one in advance, as the links of the 404 page do. Nothing is drawn for such a request, or the draw would be made before the visit.
- A canonical address is a hint. A search engine that finds a public link with the parameter may still list that address by itself.
- The link to the other language names its portfolio when it is not the GameBoy, so a visitor whose browser refuses cookies stays in it. If that browser also prefers French, it cannot go back to English: next-intl has nowhere to remember the choice.
