# Facts are shared and copy belongs to each portfolio

Each portfolio presents the same projects in its own voice. The facts (dates, links, technologies, images) live in one shared source, so correcting one corrects it everywhere. The words live with the portfolio that says them, in French and in English, and a portfolio picks which projects it shows.

## Considered Options

- **One shared text for every portfolio:** rejected. The voice is half of what makes them different.
- **Everything in each portfolio:** rejected. A date or a dead link would have to be fixed as many times as there are portfolios.

## Consequences

- `src/content/projects.json` and `aboutTimeline.json` hold facts and text together. They belong to the GameBoy drawn in CSS and leave with it (ADR 0001): the shared source is written next to them, and until then a correction is made in both places.
- Copy is the real cost of a new portfolio, in two languages: three to five projects each is enough.
- A missing translation fails the tests, as it does now.
