# A cookie picks the portfolio and URLs never change

Every portfolio answers on the same URLs (`/`, `/projects`, `/about`, `/contact`, and the same under `/fr`). A cookie holds the one the wheel picked, and `src/proxy.ts` rewrites the request to that portfolio's routes after next-intl has settled the language. Without the cookie the GameBoy answers: that is what search engines and direct links get. A `?portfolio=` parameter forces one, to share a given portfolio. Changing portfolio reloads the page, so nothing of the previous one is left behind.

The wheel turns on the first visit to the home page and when the home page is reloaded. It never stands in front of an inner page. A browser gives a page no way to tell a hard refresh from a normal one, and phones have none, so any reload of the home page counts.

## Considered Options

- **One URL per portfolio** (`/gameboy/projects`): rejected. The same content on several URLs competes with itself in search results, and the current URLs would need redirects.
- **Choosing in the browser:** rejected. The visitor would see one portfolio flash before another, and every portfolio would be downloaded.

## Consequences

- A shared link may show another portfolio than the sender saw, unless it carries the parameter.
- The internal routes must not be reachable or indexed on their own.
- Pages are rendered on demand today, because the root layout asks for the locale before it is set. Serving them as static pages is part of the move to one root layout per portfolio.
