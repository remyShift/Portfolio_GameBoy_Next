# Portfolio

My portfolio, a 3D GameBoy you can open and play: [remy-shift.dev](https://remy-shift.dev).

Scroll to open it, climb the mountain of my career with its buttons, and press a cartridge to read a project. It speaks French and English.

## Run it

You need Node 22 and [pnpm](https://pnpm.io/installation).

```bash
git clone https://github.com/remyShift/Portfolio_GameBoy_Next.git
cd Portfolio_GameBoy_Next
pnpm install
pnpm dev
```

The site is on [localhost:3000](http://localhost:3000), which leads to `/en` or `/fr`. Both show the wheel. Each portfolio has its own address in each language:

- [localhost:3000/en/gameboy](http://localhost:3000/en/gameboy), and `/fr/gameboy` in French
- [localhost:3000/en/door-to-door](http://localhost:3000/en/door-to-door), and `/fr/door-to-door` in French

It works without any configuration.

## Check it

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
pnpm weight
```

## Find your way

| Folder | What is in it |
|---|---|
| `src/app/` | Routes, one group per portfolio |
| `src/portfolios/gameboy/` | The 3D GameBoy: its scene, its buttons, its words in both languages |
| `src/portfolios/door-to-door/` | The second portfolio, a building to climb |
| `src/wheel/` | The wheel of the home page: the visitor spins it, then goes into the portfolio that it gives, or picks one |
| `src/scene/` | What every 3D scene shares |
| `src/content/facts.ts` | The facts about the projects and the career: dates, links, stacks |
| `messages/` | Titles, descriptions and labels, in both languages |
| `docs/adr/` | The decisions behind the code, and why |

To change what the console says, edit the JSON files in `src/portfolios/gameboy/mountain/words/`. A test fails if one language is missing.

## Built with

Next.js, React, TypeScript, three.js, React Three Fiber, Tailwind CSS and next-intl.
