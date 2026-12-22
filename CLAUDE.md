@AGENTS.md

# Portfolio

Rémy's personal portfolio, live on `remy-shift.dev` (Vercel). Today it is one 3D GameBoy, which replaced a 2D one drawn in CSS. It is becoming several portfolios with the same projects and a different world each. Each one has its own address, and the home page is a wheel that draws one of them. `README.md` covers setup; the decisions and their reasons are in `docs/adr/`: read the ones that govern an area before touching it.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript 6 in strict mode
- React Three Fiber on top of three.js for the scenes (ADR 0006)
- Tailwind 4, configured in the style sheet of each portfolio (`src/portfolios/gameboy/gameboy.css`)
- next-intl 4: every address starts with its language, `/en` or `/fr`, and `/` leads to one of them. Next 16 calls the middleware a proxy: `src/proxy.ts`
- Vitest with Testing Library, ESLint 10 (flat config), Prettier
- Node 22, fixed by `engines` in `package.json`, which Vercel follows. pnpm only, never npm or yarn

Versions here are majors: `package.json` is the reference. This Next.js may differ from what you remember, so check its docs before using an API.

## Architecture

- `src/app/(gameboy-3d)/`: routes, thin. One group per portfolio, each with its own root layout, CSS and fonts (ADR 0001). There is no API route.
- `src/app/(<group>)/[locale]/<name>/`: the address of a portfolio, `/fr/gameboy` for instance. `/[locale]/page.tsx` is the home page as robots read it, with the words of the GameBoy: a person gets the wheel there.
- The addresses of the former 2D GameBoy redirect to the home page, from `next.config.mjs`.
- `src/app/global-not-found.tsx` and `src/app/global-error.tsx`: what answers when no root layout does.
- `src/portfolios/gameboy/`: the 3D GameBoy. `TextVersion.tsx` puts its words in the HTML, for search engines, screen readers and browsers without 3D (ADR 0002).
- `src/portfolios/gameboy/music/`: its background music, written as notes and played with Web Audio, without any sound file. `src/lib/music/` reads the notes, for the convenience store too: each portfolio has its tune and its instruments.
- `src/portfolios/door-to-door/`: the second portfolio, a building drawn with ink where each floor is a step of the career. The page climbs it as it scrolls (ADR 0008). The domain says where the character is and what the doors do: `plan.ts` and `route.ts` for the building, `tour.ts` for what the visitor asks. `scene/` draws it, the character in sheets of paper (ADR 0007), the building in `scene/building/` and what is behind its doors in `scene/rooms/`. `reading.ts` says what can be read at a door, `stories.ts` joins the words of `words/` with the shared facts, and `TextVersion.tsx` puts them in the HTML.
- `src/portfolios/sneakers/`: the third portfolio: a pile of shoe boxes drawn by the code, one for each project, with the career on a foot gauge at its foot and an empty box for the contact. The page goes down the pile as it scrolls, and a box opens on its project (ADR 0011). It joined the wheel on 21 December 2026, while its gauge and its empty box were still being built. `pileWords.ts` joins the words of `words/` with the shared facts, and `TextVersion.tsx` puts them in the HTML, which the page shows until its scene comes.
- `src/portfolios/shift24/`: the fourth portfolio: a convenience store in Seoul drawn by the code, one fridge for each project and the career on the ticket of the till (ADR 0013). The visitor presses the doors to go in, then the page walks to the till as it scrolls. A hand wipes the fog of a fridge and a tap opens it. `walk.ts` says where the visitor is, with `entrance.ts` for the doors of the shop, `tour.ts` adds which fridge is open, `stride.ts` how the visitor walks, heard in `sound/`, `fog.ts` and `door.ts` what a glass and a door do. `signs.ts` holds everything written in Korean.
- `src/language/`: the language that the visitor reads. Each page holds the words of both, `inEveryLanguage` on the server and `useWords` in the browser, and changes in place (ADR 0010). It keeps the address, the cookie and the title of the tab in step.
- `src/scene/`: what every 3D scene shares, with React Three Fiber (ADR 0006): the canvas, the loading of a model and of a font, the framing of the camera, the drag of the pointer, the keys of the keyboard.
- `src/content/facts.ts`: the facts that every portfolio shares (ADR 0003): projects, career, availability, email. `availability.ts` says when Rémy is available: from a date, then now, without any deployment, because the pages are made again every hour (ADR 0009). `messages/*.json`: titles, descriptions and labels, one namespace per portfolio. The copy of a portfolio lives with it (ADR 0003): `src/portfolios/gameboy/mountain/words/`, `src/portfolios/door-to-door/words/`.
- `src/proxy.ts`: what the site answers at an address: the language of `/`, the draw of the home page, the links from before the portfolios had an address (ADR 0002). The rules are in `src/lib/siteAnswer.ts` and the addresses in `src/lib/addresses.ts`. A new portfolio starts with its line in `PORTFOLIOS`, in `eslint.config.mjs`, before any code: without it, nothing checks the boundary between it and the others (ADR 0001). Only Rémy can add it, so ask for it first. Then it is one name in `PORTFOLIOS`, in `src/lib/portfolioChoice.ts`, which gives it an address, then in `ON_THE_WHEEL` when the wheel can give it (ADR 0011). `src/lib/audience.ts` says who gets no draw.
- `src/wheel/`: the wheel of the home page, over a portfolio until the visitor goes in (ADR 0002). It belongs to no portfolio and imports none: `src/app/fetchPortfolio.ts` knows what each one has to load. `draw.ts` says what the visitor can do, with `stages.ts` for where they are and `turning.ts` for the wheel itself, `hand.ts` what a finger does to it, `arrival.ts` whether it comes at all, `seats.ts` and `spin.ts` where it stops, and `scene/` draws it. The server makes the first draw, loaded under the wheel in `src/app/(<group>)/[locale]/<name>/wheel/`. `entrance.ts` is the way in: the page takes the address of the portfolio under the wheel, and another portfolio is another page, which `WheelView.tsx` covers with the last image of the wheel until its scene is drawn. In the layout of every portfolio, `PageHistory.tsx` opens the page again when the back button changes its address. Every portfolio has a link back to the wheel, `WheelLink.tsx` in its `controls/`, with the same name and the same icon drawn in its own way.
- `src/lib/`: the addresses of the site, the choice of a portfolio, the sound and what plays a tune, without React. Storage goes through `browserStorage.ts`: a browser can refuse it, and the site must still work. `src/types/`: the languages of the site.

A new architectural decision gets its own ADR, next number, same shape as the others: the decision as title, a paragraph, `## Considered Options`, then `## Consequences` when there are some.

## Working

- **Plan, then architecture, then code.** Agree on the approach before any change that is not trivial.
- **TDD is mandatory on the domain** (ADR 0004): red, green, refactor, in short cycles. It is a way to design, not a rule about which file comes first. The method is in `.claude/skills/tdd.md`.
- The domain is what the site decides: the choice of a portfolio, the content in both languages, the state behind a scene. It is plain TypeScript, without React or three.js. Rendering, 3D and animation are checked by eye: no end-to-end suite, no test on how things look.
- A bug in the domain starts with a test that reproduces it.
- Tests run real code. A mock only stands at a boundary the test cannot cross: the network, the clock. Assert what the user or the caller gets, not how the code got there.
- **Done means all of these pass**: `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, then `pnpm weight`, which refuses a page that sends too much JavaScript: its limit is in `scripts/check-page-weight.mjs`. `pnpm format` applies Prettier. The build needs no secret.
- If `pnpm build` crashes inside Turbopack for no clear reason, delete `.next` and try again: a stale cache does that.

## Code

The standards are in `.claude/skills/`, and a change that breaks them is sent back in review:

- [`clean-code.md`](.claude/skills/clean-code.md): one responsibility per unit, no duplication, no dead code
- [`naming.md`](.claude/skills/naming.md): names that say the intent, no `Helper`, `Utils`, `Data` or `Manager`
- [`git-workflow.md`](.claude/skills/git-workflow.md): commits, branches, pull requests

ESLint enforces most of it, over a baseline that only shrinks (ADR 0005):

- New code passes every rule. When a rule gets in the way, say so and leave the call to Rémy: never loosen `eslint.config.mjs` or add to `eslint-suppressions.json`. An `eslint-disable` carries `-- reason`.
- After fixing a frozen violation, run `pnpm exec eslint . --prune-suppressions`.
- Hooks catch it early. Husky lints and formats what is staged, and reinstalls when a pull changes the lockfile. In a Claude session, `.claude/hooks/` lints each edited file, refuses any change to the rules or their baseline other than a prune, and refuses a pull request that does not fill the template.
- The rules serve the intent, not the reverse: a function cut in two only to stay under 40 lines, or a constant named after its value, misses the point.

Also:

- No `any`, `as unknown` or `@ts-ignore` without a comment that justifies it.
- No `src/utils/` or `src/helpers/` folder.
- Comment why, never what. A comment that restates the code is removed.

## Areas that demand rigor

- **Contact**: there is no form. Visitors write by email, to the address of `src/content/facts.ts`. The site reads no environment variable and holds no secret.
- **SEO**: every page sets its own description and its own card. The home page in each language is the only canonical address (ADR 0002).
- **Languages**: a string added in one language is added in the other in the same change. Tests hold both the messages and the content to that.
- **Accessibility**: one `<h1>` per page, `aria-hidden` and `alt=""` on decoration, everything reachable from the keyboard, `prefers-reduced-motion` respected.
- **Sound on phones**: audio only starts from a user gesture. `src/lib/retroAudio.ts` explains why; check any change there on a real iPhone.

## Git

- Conventional Commits, in English like branch names and pull requests, imperative, under 70 characters.
- Branches are named `<type>/<slug>`. One pull request per plan step.
- No `Co-Authored-By` and no AI attribution, in commits or pull requests.
- Claude commits, pushes, opens pull requests and merges them without asking. It asks Rémy about the product, the content, the repository settings and the secrets.
- A pull request merges when the CI and the `claude-review` status both pass on its last commit. After a fix, add the `claude-review` label to ask for a new pass.
- A pull request fills `.github/PULL_REQUEST_TEMPLATE.md`.
- **This repository is public.** Nothing confidential about a client goes in code, commits, pull requests or screenshots. When in doubt, ask.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
