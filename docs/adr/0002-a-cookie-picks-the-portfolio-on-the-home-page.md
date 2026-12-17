# A cookie picks the portfolio on the home page and the words of each one are in its HTML

Each portfolio chooses its own pages. The only one it has to answer on is the home page: the 3D GameBoy, for instance, holds its projects, career and contact on that single address. There is no simple version of the site, with plain pages shared by every portfolio. Instead, the home page carries the words of its portfolio in its HTML, sent by the server: the same ones as the scene, taken from the same copy, with headings and links. Search engines and screen readers read them there, and they show on the page when a browser cannot draw the scene.

The addresses of the former site, `/projects`, `/projects/fun-stats`, `/about`, `/contact`, `/settings` and `/gameboy-3d`, and the same under `/fr`, redirect to the home page in the same language. Any other unknown address stays a 404, on a page that links to the home page.

A cookie holds the portfolio that the visitor chose, and `src/proxy.ts` rewrites the home page to it after next-intl has settled the language. Without the cookie, or with one that names no portfolio, a portfolio is drawn. A `?portfolio=` parameter forces one, to share a given portfolio, and is remembered. Changing portfolio reloads the page, so nothing of the previous one is left behind.

On a first visit, without a cookie or a `?portfolio=` link, the visitor stands in front of a wheel that keeps still. They take it with a finger or a mouse and throw it, or press it. It goes the way of the gesture, at its speed, for 2 to 3 seconds: longer when the throw is stronger, never quite the same, and never more, however strong. Each portfolio has the same chance whatever the gesture, and one that is too weak draws nothing. They go in with a button, and only then does the camera go into the miniature. Or they throw it again, as many times as they like: it never gives the one that has just come out, so with two portfolios it always gives the other. They can also go back to the still wheel of the beginning. Nothing happens by itself, however long they wait.

No button says to spin it. A small hand shows the gesture on the wheel, and goes away as soon as the visitor takes it. The button is there for who uses a keyboard or listens to the page: it only shows when the Tab key reaches it.

Under the wheel, before the spin and after it, "Cheat" opens a choice: the portfolios by name, as cards or on the wheel itself, and the way back to the draw. It is an ace half out of a sleeve, and it is not hidden. It is the shortcut of a recruiter in a hurry, in place of the press that used to skip the wheel.

The cookie keeps the portfolio where the visitor went in, not the one that came out first. Standing in front of the wheel remembers nothing: on a first visit, a page reloaded there shows the wheel again, with a new draw. From then on the site opens straight on that portfolio. The wheel never comes when the page is reloaded once inside, nor on a `?portfolio=` link: that is the link Rémy sends to recruiters.

Every portfolio has a way back to the wheel, within reach as soon as it opens, without scrolling. It has the same name everywhere, "Spin the wheel", and the same small icon, a wheel with its pointer and its stand. How it is drawn and where it stands belong to each portfolio: pixels at the bottom left of the closed GameBoy, then a line of its Start menu, and ink at the bottom of the menu of the building. A new portfolio brings its own. It is a link, `?leaving=<portfolio>`: the server draws among the other portfolios and shows the wheel, still. The parameter only serves the server, when the visitor arrives, and nobody understands it in an address: the page takes it out at once. The cookie does not change until the visitor goes in. So the portfolio that they left is what a reload in front of this wheel opens, like the back button. Who asks for the wheel gets it even from a browser that refuses cookies: there, the address names the portfolio that they left, then the one that they went into.

While the wheel waits, a link changes the language. It opens the page again, since the server chooses the words, the title and the portfolio under the wheel: the wheel comes back still, in the other language, with a new draw. It says again what the visitor leaves, `?leaving=`, without which the portfolio that they left would open. It is not there after a result, which it would lose.

The wheel has a look of its own, a gaming table, which belongs to no portfolio: green felt, black lacquer, pink and ivory, and a typeface that only its pages download. Its seats turn into the colour of the page behind them while the camera goes in.

The server makes the first draw, not the wheel. `src/proxy.ts` picks the portfolio and shows its page with the wheel over it, from an inner route, `/<portfolio>/wheel`. The first spin shows a result that is already there. While the visitor looks at the wheel, what this portfolio needs is downloaded, and it starts when they go in, behind the last image of its miniature. Its words are in the HTML from the beginning. The next draws are made in the browser.

Another portfolio is another page, with its own root layout (ADR 0001). What its scene needs is downloaded as soon as the wheel gives it. The camera goes in, then the browser goes to the link of this portfolio, which the server remembers. The last image of the wheel goes along in the storage of the tab: the next page shows it from its first image until its own scene is drawn, then takes the name of the portfolio out of its address. Nobody sees an empty screen, nor that the page has changed.

The wheel is never in the way. When it cannot be drawn, or is not there three seconds after the request, it goes away and the portfolio is there, and remembered. A style sheet holds the same limit, for a page whose JavaScript never comes. A visitor who asked for less motion gets the portfolio that the server drew, without the wheel. A browser that refuses cookies gets the GameBoy without the wheel, since each of its visits would be the first one. Without JavaScript, the page leads to the GameBoy and its words.

Search engines only see the GameBoy for now. They come without a cookie and nothing is drawn for a robot that says what it is: the proxy gives it the GameBoy, with its words, its title and its description. A visitor can read all of them, in the GameBoy or under the wheel that leads to it. Every portfolio gives the plain home page as its canonical address, and the sitemap only lists that page. The portfolios tell the same career under the same title: indexed together they would compete with each other.

A shared link shows what it opens. The bare address shows the wheel: its card, which is the title, the description and the image that social networks read (`og:` and `twitter:`), is the one of the wheel, in the language of the address, on the same page that gives search engines the words of the GameBoy. Only the card differs, and search engines do not index it. `?portfolio=<name>` shows that portfolio. The robots of social networks read the same addresses as everybody, so each of the two needs its own page: the GameBoy answers a link that names it on an inner route, `/gameboy`, which only differs by its card.

In front of the wheel, the tab has the title and the icon of the wheel. Those of the portfolio that was drawn would give the result away. The page takes them from the browser when the visitor goes in.

The rules are in `src/lib/portfolioChoice.ts`. A portfolio is one name in its list, and that name is also the folder of its pages.

This is the seventh version of this decision. In the first, every portfolio answered on the same URLs, which forced the same pages on worlds that have no use for them. In the second, the inner URLs belonged to a simple version, decided against on 16 December 2026. In the third, the wheel turned on the first visit and at each reload. Rémy decided against it the same day. In the fourth, it only turned on a button. In the fifth, live for an evening, it turned by itself on a first visit and a press skipped it: the visitor watched a draw that they had not asked for, and had no say in its result. He changed it that evening. The wheel no longer hides a loading, it is the first thing to play with, and the loading happens under it. In the sixth, live the same evening, a large button launched it and it always turned for 1.5 seconds: the visitor saw the same thing each time, and had little reason to touch the wheel.

## Considered Options

- **A simple version, in plain pages, next to the portfolios:** rejected. It is one more site to design and keep up to date, to say what the portfolios already say. What it was for, search engines and browsers without 3D, only needs the words.
- **The same pages in every portfolio:** rejected. A village, a building or a pile of boxes has its own way of showing projects, and copying a list of pages into each would flatten them.
- **One URL per portfolio** (`/gameboy/projects`): rejected. The same content on several URLs competes with itself in search results, and the current URLs would need redirects.
- **Turning the wheel at each reload:** rejected. It stands between a visitor in a hurry and the work, and a browser gives a page no way to tell a hard refresh from a normal one.
- **Sending a shared link to the bare home page once the cookie is set:** rejected. The robots of social networks keep no cookie: they would show the GameBoy for every link.
- **The title and the description of the wheel for search engines too:** rejected. The result of a search would promise a wheel over the words of the GameBoy, and somebody who looks for Rémy wants his name and his work.
- **The card of the GameBoy on the bare address, as before:** rejected. The link opens on a wheel, and may lead to the building.
- **A `noindex` on the other portfolios:** rejected for now. Next to a canonical address that points at the home page, it says two opposite things about the one page that has to stay in search results.
- **A page for the wheel alone, which then loads the portfolio:** rejected. With everything already downloaded, the second page still took 0.5 to 0.8 seconds to show its scene on a simulated phone (16 December 2026), on an empty screen, right after the wheel.
- **Keeping the words of the GameBoy under the wheel whatever was drawn:** rejected. They would be downloaded by every visitor for robots that already get the GameBoy.
- **Choosing in the browser:** rejected. The visitor would see one portfolio flash before another, and every portfolio would be downloaded.

- **Changing the language without opening the page again:** rejected. The portfolio under the wheel would still be in the other language, and going into it would mean another page.
- **Going in by itself two seconds after the wheel stops:** rejected. It saves a press, but a visitor who wants another portfolio would have to hurry.
- **Hiding the choice by hand behind a gesture:** rejected. Without it, a visitor in a hurry needs two presses and a spin before they see the work.
- **Keeping `?leaving=` in the address, for a reload to show the wheel again:** rejected on 17 December 2026, after a day live. It is the first thing that a visitor reads there, and it means nothing to them.
- **Remembering the first draw as soon as the page opens:** rejected. A reload in front of the wheel would open a portfolio that the visitor has not entered, and the wheel would be lost.
- **The same button, at the same place, in every portfolio:** rejected. On a phone, the cartridges take the four corners around the open GameBoy, and a button that looks like none of them belongs to nobody.
- **Loading another portfolio in the same page:** rejected. Its CSS and its fonts would mix with those of the first one, which the root layouts are there to prevent.
- **The transitions between pages of the browser (`@view-transition`)**, to go to the other portfolio: rejected. They fade to the first image of the next page, before its scene is drawn.

## Consequences

- The redirects are temporary: a browser keeps a permanent one for good, and a later portfolio may want a page at one of these addresses.
- The words of a portfolio are written once. A scene and the text of its page read the same copy, so neither can fall behind the other.
- While the scene is there, the links of that text are out of the reach of the Tab key: the focus never lands on something that nobody sees.
- A mistyped address is never answered by the home page with a success: search engines would index it as a copy of `/`. The 404 page of ADR 0001 is still needed.
- A shared link to the home page may show another portfolio than the sender saw, unless it carries the parameter.
- The address that a shared portfolio gives to social networks (`og:url`) carries the parameter, unlike its canonical address. Some networks read that address again to find the image.
- On the bare address, the GameBoy answers on the route of the home page itself, so nothing is rewritten for a robot. The pages of a portfolio that a link names are on an inner route, `/gameboy` or `/door-to-door`, and those under the wheel on `/gameboy/wheel` and `/door-to-door/wheel`. They redirect to the home page with this portfolio. They cannot be reached or indexed on their own, and the hidden address where one was built keeps working.
- The pages stay static. The proxy runs before the cache of Vercel, which keeps one page for each inner route, and browsers check with the server before they show a page again. Neither can give the portfolio of somebody else, or the previous one after a change.
- The answer to a first visit, or to a link that names a portfolio, is never kept by the browser (`no-store`). Vercel says that a page has not changed without sending the cookie again, so a link opened twice would not be remembered the second time. And going back to a page kept with the wheel would show it again to somebody who has gone in since.
- The page that opens under the wheel asks the server to remember it, with a request that only wants the cookie. Safari forgets after a week what a page writes in a cookie by itself.
- Between the press on the button and the portfolio, a simulated phone takes 0.8 seconds for the one under the wheel, which is the time that the camera takes, and 1.3 to 1.6 seconds for another one. On a slow connection (1.6 Mb/s) the wheel never comes in time, and its download costs 0.4 to 0.7 seconds.
- Every page starts with a few lines of script that look for the last image of a wheel. They are the only ones that run before React.
- A page asks for another one in advance, as the links of the 404 page do. Nothing is drawn for such a request, or the draw would be made before the visit.
- A canonical address is a hint. A search engine that finds a public link with the parameter may still list that address by itself.
- The link to the other language names its portfolio when it is not the GameBoy, so a visitor whose browser refuses cookies stays in it. If that browser also prefers French, it cannot go back to English: next-intl has nowhere to remember the choice.
