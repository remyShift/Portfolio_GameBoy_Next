# Each portfolio has its address, and the home page is the wheel

Each portfolio answers at its own address, in both languages: `/fr/gameboy`, `/en/gameboy`, `/fr/door-to-door`, `/en/door-to-door`, `/fr/sneakers`, `/en/sneakers`, `/fr/shift24`, `/en/shift24`. It opens there straight away, without the wheel, and a reload stays there. That is the link that Rémy sends to recruiters. The home page, `/fr` or `/en`, always shows the wheel to a person, even to somebody who has come before. The bare address, `/`, leads to one of the two: the language already chosen, otherwise the one of the browser. Every address names its language.

A portfolio chooses what is behind its address. The 3D GameBoy, for instance, holds its projects, career and contact on a single page. There is no simple version of the site, with plain pages shared by every portfolio. Instead, each page carries the words of its portfolio in its HTML, sent by the server: the same ones as the scene, taken from the same copy, with headings and links. Search engines and screen readers read them there, and they show on the page when a browser cannot draw the scene.

Nothing remembers the portfolio that a visitor chose. The address says it, and the buttons of the browser do the rest. Going from a portfolio to another one goes through the wheel and opens another page, so nothing of the previous one is left behind.

The addresses of the former site, `/projects`, `/projects/fun-stats`, `/about`, `/contact`, `/settings` and `/gameboy-3d`, alone or after a language, redirect to the home page. So do the links from before the portfolios had an address: `?portfolio=<name>` leads to the address of this portfolio and `?leaving=<name>` to the wheel, without losing the other parameters of the link. Any other unknown address stays a 404, on a page that links to the home page.

On the home page, the visitor stands in front of a wheel that comes in with a whole turn, as if somebody had just let it go, then keeps still. They take it with a finger or a mouse and throw it, or press it. It goes the way of the gesture, at its speed, for 2 to 3 seconds: longer when the throw is stronger, never quite the same, and never more, however strong. Each portfolio has the same chance whatever the gesture, and one that is too weak draws nothing. They go in with a button, and only then does the camera go into the miniature. Or they throw it again, as many times as they like: it never gives the one that has just come out, so with four portfolios it gives one of the three others. They can also go back to the still wheel of the beginning. Nothing happens by itself, however long they wait.

No button says to spin it. A small hand shows the gesture on the wheel, and goes away as soon as the visitor takes it. The button is there for who uses a keyboard or listens to the page: it only shows when the Tab key reaches it.

Under the wheel, before the spin and after it, "Cheat" opens a choice: the portfolios by name, as cards or on the wheel itself, and the way back to the draw. It is an ace half out of a sleeve, and it is not hidden. It is the shortcut of a recruiter in a hurry, in place of the press that used to skip the wheel.

Going in, by the button or by "Cheat", leads to the address of the portfolio, and the back button leads back to the wheel. A page reloaded in front of the wheel shows it again, with a new draw.

Every portfolio has a way back to the wheel, within reach as soon as it opens, without scrolling. It has the same name everywhere, "Spin the wheel", and the same small icon, a wheel with its pointer and its stand. How it is drawn and where it stands belong to each portfolio: pixels at the bottom left of the closed GameBoy, then a line of its Start menu, ink at the bottom of the menu of the building, a black tag at the top left of the pile, whose wheel has the colours of its boxes, and a white label at the top left of the convenience store, whose wheel is green. A new portfolio brings its own. It is a plain link to the home page in the same language. The browser tells the server which page the link was on (`Referer`), and the server draws among the other portfolios. The first spin never gives the portfolio that the visitor has just left, and the address says nothing of it.

As long as the wheel is there, a link changes its language in place (ADR 0010): the result stays, and the portfolio under the wheel opens in that language.

The wheel has a look of its own, a gaming table, which belongs to no portfolio: green felt, black lacquer, pink and ivory, a sky-blue seat for the pile, a mint one for the convenience store, and a typeface that only its pages download. Its seats turn into the colour of the page behind them while the camera goes in.

The server makes the first draw, not the wheel. `src/proxy.ts` picks the portfolio and shows its page with the wheel over it, from an inner route, `/<portfolio>/wheel`. The first spin shows a result that is already there. While the visitor looks at the wheel, what this portfolio needs is downloaded, and it starts when they go in, behind the last image of its miniature. Its words are in the HTML from the beginning. The next draws are made in the browser.

The portfolio under the wheel does not open another page: only the address changes. The buttons of the browser then change nothing but the address either, so the page opens again when it no longer shows what its address says. Every portfolio follows them, in its layout: once reloaded, its page is still the same one for the browser.

Another portfolio is another page, with its own root layout (ADR 0001). What its scene needs is downloaded as soon as the wheel gives it. The camera goes in, then the browser goes to the address of this portfolio. The last image of the wheel goes along in the storage of the tab: the next page shows it from its first image until its own scene is drawn. Nobody sees an empty screen, nor that the page has changed.

The wheel is never in the way. When it cannot be drawn, or is not there three seconds after the request, it goes away and the portfolio is there, at its address. A style sheet holds the same limit, for a page whose JavaScript never comes. A visitor who asked for less motion gets the portfolio that the server drew, without the wheel. In these cases the address of the portfolio replaces the one of the wheel: a back button that leads to the home page would only bring the visitor here again. Without JavaScript, the home page leads to the address of the GameBoy and its words.

Search engines have one page for each language: the home page, with the words, the title and the description of the GameBoy. Nothing is drawn for a robot that says what it is, so it reads the GameBoy there and no wheel. A visitor can read all of it, in the GameBoy or under the wheel that leads to it. Every portfolio gives the home page in its language as its canonical address, and the sitemap only lists the home page. Only the home page names its translations (`hreflang`), with the bare address for who reads neither language (`x-default`). The portfolios tell the same career under the same title: indexed together they would compete with each other.

A shared link shows what it opens. The home page shows the wheel: its card, which is the title, the description and the image that social networks read (`og:` and `twitter:`), is the one of the wheel, in the language of the address, on the same page that gives search engines the words of the GameBoy. Only the card differs, and search engines do not index it. The address of a portfolio shows that portfolio.

In front of the wheel, the tab has the title and the icon of the wheel. Those of the portfolio that was drawn would give the result away. The page takes them from the browser when the visitor goes in.

The rules are in `src/lib/siteAnswer.ts`, and the addresses in `src/lib/addresses.ts`. A portfolio is one name in `PORTFOLIOS`, in `src/lib/portfolioChoice.ts`, and that name is also its address and the folder of its pages. The wheel only gives those of `ON_THE_WHEEL`, the second list of that file: a portfolio comes there once it is built (ADR 0011).

This is the eighth version of this decision. In the first, every portfolio answered on the same URLs, which forced the same pages on worlds that have no use for them. In the second, the inner URLs belonged to a simple version, decided against on 16 December 2026. In the third, the wheel turned on the first visit and at each reload. Rémy decided against it the same day. In the fourth, it only turned on a button. In the fifth, live for an evening, it turned by itself on a first visit and a press skipped it: the visitor watched a draw that they had not asked for, and had no say in its result. He changed it that evening. The wheel no longer hides a loading, it is the first thing to play with, and the loading happens under it. In the sixth, live the same evening, a large button launched it and it always turned for 1.5 seconds: the visitor saw the same thing each time, and had little reason to touch the wheel.

In the first seven, every portfolio answered on the home page, and from the second to the seventh a cookie picked which one, for a year. Rémy decided against it on 17 December 2026, after using the site for a day. His own link always opened the building on his phone and never the wheel, for a reason that nothing on the screen told him. Two people with the same link saw two different sites. Only French had a path, and the name of a portfolio was a parameter that the page then took away. The cookie also had a cost in code: a request to set it, an address to tidy up, and another behaviour for browsers that refuse it. The price of the new version is that a returning visitor goes through the wheel again, unless they kept the address of a portfolio. Rémy accepted it.

## Considered Options

- **A simple version, in plain pages, next to the portfolios:** rejected. It is one more site to design and keep up to date, to say what the portfolios already say. What it was for, search engines and browsers without 3D, only needs the words.
- **The same pages in every portfolio:** rejected. A village, a building or a pile of boxes has its own way of showing projects, and copying a list of pages into each would flatten them.
- **A cookie that keeps the chosen portfolio on the home page:** it was the decision until 17 December 2026, see above.
- **An address for each project of a portfolio** (`/fr/gameboy/projects`): rejected. The scenes have no such pages, and each one would be one more copy of the same career.
- **English without a prefix** (`/gameboy`), as before: rejected. Only French would have a path, and the bare address would be both the English page and the one that chooses a language.
- **The portfolio that the visitor leaves in the address, in a cookie or in the storage of the tab:** rejected. The first one shows, and the other two need code on both sides for what the browser already says.
- **Every portfolio in search results:** rejected for now. The same career on several addresses competes with itself.
- **Turning the wheel at each reload, on every address:** rejected. It stands between a visitor in a hurry and the work.
- **The title and the description of the wheel for search engines too:** rejected. The result of a search would promise a wheel over the words of the GameBoy, and somebody who looks for Rémy wants his name and his work.
- **The card of the GameBoy on the home page, as before:** rejected. The link opens on a wheel, and may lead to the building or the pile.
- **A `noindex` on the other portfolios:** rejected for now. Next to a canonical address that points at the home page, it says two opposite things about the one page that has to stay in search results.
- **A page for the wheel alone, which then loads the portfolio:** rejected. With everything already downloaded, the second page still took 0.5 to 0.8 seconds to show its scene on a simulated phone (16 December 2026), on an empty screen, right after the wheel.
- **Keeping the words of the GameBoy under the wheel whatever was drawn:** rejected. They would be downloaded by every visitor for robots that already get the GameBoy.
- **Choosing in the browser:** rejected. The visitor would see one portfolio flash before another, and every portfolio would be downloaded.
- **Going in by itself two seconds after the wheel stops:** rejected. It saves a press, but a visitor who wants another portfolio would have to hurry.
- **Hiding the choice by hand behind a gesture:** rejected. Without it, a visitor in a hurry needs two presses and a spin before they see the work.
- **The same button, at the same place, in every portfolio:** rejected. On a phone, the cartridges take the four corners around the open GameBoy, and a button that looks like none of them belongs to nobody.
- **Loading another portfolio in the same page:** rejected. Its CSS and its fonts would mix with those of the first one, which the root layouts are there to prevent.
- **The transitions between pages of the browser (`@view-transition`)**, to go to the other portfolio: rejected. They fade to the first image of the next page, before its scene is drawn.

## Consequences

- The redirects are temporary: a browser keeps a permanent one for good, and a later portfolio may want a page at one of these addresses.
- The words of a portfolio are written once. A scene and the text of its page read the same copy, so neither can fall behind the other.
- While the scene is there, the links of that text are out of the reach of the Tab key: the focus never lands on something that nobody sees.
- A mistyped address is never answered by the home page with a success: search engines would index it as a copy of the home page. The 404 page of ADR 0001 is still needed.
- The address that a portfolio gives to social networks (`og:url`) is its own, unlike its canonical address. Some networks read that address again to find the image.
- On the home page, a robot reads the page of this route, so nothing is rewritten for it. The pages under the wheel are on inner routes, `/<language>/<portfolio>/wheel`. Opened by their own address, they redirect to the home page.
- The pages stay static. The proxy runs before the cache of Vercel, which keeps one page for each route.
- next-intl no longer names the translations in a header of every answer (`alternateLinks`): it would name those of the portfolios too.
- The address changes through the router of Next.js when the visitor goes into the portfolio under the wheel. An address changed behind its back comes undone: on a page that the browser had kept, the router writes the former one again when the portfolio wakes.
- Vercel Analytics follows the same router, so it can count the wheel and each portfolio apart.
- The bare address, which search engines knew as the English page, now redirects to `/en` or `/fr`. They need some time to follow.
- A browser that hides the previous page from the site gets a draw among all the portfolios.
- Between the press on the button and the portfolio, a simulated phone takes 0.8 seconds for the one under the wheel, which is the time that the camera takes, and 1.3 to 1.6 seconds for another one. On a slow connection (1.6 Mb/s) the wheel never comes in time, and its download costs 0.4 to 0.7 seconds.
- Every page starts with a few lines of script that look for the last image of a wheel. They are the only ones that run before React.
- A page asks for another one in advance, as the links of the 404 page do. Nothing is drawn for such a request, or the draw would be made before the visit.
- A canonical address is a hint. A search engine that finds a public link to a portfolio may still list that address by itself.
