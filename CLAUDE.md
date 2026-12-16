@AGENTS.md

# Portfolio

Rémy's personal portfolio, live on `remy-shift.dev` (Vercel). Today it is one 3D GameBoy. It is becoming several portfolios with the same projects and a different world each, picked by a wheel. `README.md` covers setup; the decisions and their reasons are in `docs/adr/`: read the ones that govern an area before touching it.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript 6 in strict mode
- Tailwind 4, still configured through `tailwind.config.ts` (`@config` in `src/app/(gameboy-2d)/globals.css`)
- next-intl 4: `en` by default without a prefix, `fr` under `/fr`. Next 16 calls the middleware a proxy: `src/proxy.ts`
- Zod 4, React Hook Form, Resend for the contact form, framer-motion, Sonner
- Vitest with Testing Library, ESLint 10 (flat config), Prettier
- Node 22, fixed by `engines` in `package.json`, which Vercel follows. pnpm only, never npm or yarn

Versions here are majors: `package.json` is the reference. This Next.js may differ from what you remember, so check its docs before using an API.

## Architecture

- `src/app/(gameboy-2d)/` and `src/app/(gameboy-3d)/`: routes, thin. Each group has its own root layout, CSS and fonts (ADR 0001). `src/app/api/contact/send/`: the only API route.
- `src/app/global-not-found.tsx` and `src/app/global-error.tsx`: what answers when no root layout does.
- `src/portfolios/gameboy/`: the 3D GameBoy, the home page in both languages. It imports nothing from the 2D one. `TextVersion.tsx` puts its words in the HTML, for search engines, screen readers and browsers without 3D (ADR 0002).
- `src/scene/`: what every 3D scene shares, with React Three Fiber (ADR 0006): the canvas, the loading of a model, the framing of the camera, the drag of the pointer, the keys of the keyboard.
- `src/components/gameboy/`: the 2D console itself, which no address shows any more. It is kept for the time to check the 3D one online, then deleted. `src/components/PageParts/`: what its screen (`Top`) and its lower half (`Bottom`) show for each page.
- `src/content/facts.ts`: the facts that every portfolio shares (ADR 0003): projects, career, availability, email. `src/content/*.json`: projects and timeline of the 2D GameBoy, facts and both languages side by side, until it leaves. `messages/*.json`: every other string, but the copy of a portfolio, which lives with it (ADR 0003): `src/portfolios/gameboy/mountain/words/`.
- `src/lib/`: the domain and the audio, without React. Storage goes through `browserStorage.ts`: a browser can refuse it, and the site must still work. `src/hooks/`, `src/schemas/`, `src/types/`: what their names say.

Where it is going, decided but not built yet:

- The GameBoy drawn in CSS is not refactored: the 3D one has replaced it, and its code is about to be deleted (ADR 0001).
- Each portfolio chooses its pages and answers at least on the home page, where a cookie picks it. The addresses of the 2D GameBoy redirect there, from `next.config.mjs` (ADR 0002).

A new architectural decision gets its own ADR, next number, same shape as the others: the decision as title, a paragraph, `## Considered Options`, then `## Consequences` when there are some.

## Working

- **Plan, then architecture, then code.** Agree on the approach before any change that is not trivial.
- **TDD is mandatory on the domain** (ADR 0004): red, green, refactor, in short cycles. It is a way to design, not a rule about which file comes first. The method is in `.claude/skills/tdd.md`.
- The domain is what the site decides: the choice of a portfolio, the content in both languages, the contact rules, the state behind a scene. It is plain TypeScript, without React or three.js. Rendering, 3D and animation are checked by eye: no end-to-end suite, no test on how things look.
- A bug in the domain starts with a test that reproduces it.
- Tests run real code. A mock only stands at a boundary the test cannot cross: the network, the clock, Resend. Assert what the user or the caller gets, not how the code got there.
- **Done means all of these pass**: `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`. `pnpm format` applies Prettier. The build needs no secret.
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

- **Contact form** (`src/app/api/contact/send/route.tsx`): Zod on the input, a honeypot (`company`), an in-memory rate limit, environment variables checked by `src/lib/env.ts` on the first send. Never log what a visitor wrote.
- **SEO**: every page sets its own description and canonical, in both languages.
- **Languages**: a string added in one language is added in the other in the same change. Tests hold both the messages and the content to that.
- **Accessibility**: one `<h1>` per page, `aria-hidden` and `alt=""` on decoration, everything reachable from the keyboard, `prefers-reduced-motion` respected.
- **Sound on phones**: audio only starts from a user gesture. `src/lib/audioUnlock.ts` and `src/lib/audioUnlockScript.ts` explain why; check any change there on a real iPhone.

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
