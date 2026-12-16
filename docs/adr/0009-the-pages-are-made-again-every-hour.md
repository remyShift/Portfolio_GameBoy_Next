# The pages are made again every hour

Some of what the site says depends on the day: from January 1, 2027, in Paris, Rémy is available now. Nobody should have to deploy for that. The pages stay prerendered and cached, one for each inner route (ADR 0002), and the server makes them again in the background when they are more than an hour old. A page more than a day old is never served: its visitor waits for the new one.

The server alone chooses the words, when it makes the page. The browser receives them and never looks at the clock.

## Considered Options

- **Deploying on the day:** rejected. Somebody has to think of it, on a holiday.
- **Choosing the words in the browser:** rejected. The HTML, which search engines and screen readers read, would keep the old sentence, and React would find another text than the one of the server.
- **Rendering each visit on the server:** rejected. Every visitor would wait, for a sentence that changes once.
- **Making the pages again every hour, without the limit of a day:** rejected. The first visitor after the hour gets the former page. On a page that nobody has opened for weeks, they would read a date long gone.

## Consequences

- On the day, a page can be late by an hour, plus one visit.
- `revalidate` is in the root layout of each portfolio, so a new portfolio needs it too. `expireTime`, in `next.config.mjs`, holds for all of them.
- What depends on the day is chosen in `src/content/availability.ts`, tested with the clock as the only thing simulated.
