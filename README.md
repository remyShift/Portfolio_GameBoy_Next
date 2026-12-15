# Portfolio

My portfolio, drawn as a GameBoy you can open: [remy-shift.dev](https://remy-shift.dev).

Every page has its own music, the site speaks French and English, and the contact form sends a real email.

## Run it

You need Node 22 and [pnpm](https://pnpm.io/installation).

```bash
git clone https://github.com/remyShift/Portfolio_GameBoy_Next.git
cd Portfolio_GameBoy_Next
pnpm install
pnpm dev
```

The site is on [localhost:3000](http://localhost:3000) in English, and on [localhost:3000/fr](http://localhost:3000/fr) in French.

Everything works without configuration except sending a message. For that, copy `.env.example` to `.env.local` and fill in a [Resend](https://resend.com) key and two addresses.

## Check it

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

## Find your way

| Folder | What is in it |
|---|---|
| `src/app/` | Routes, one group per portfolio, and the contact API |
| `src/portfolios/gameboy/` | The 3D GameBoy, under construction on a hidden address |
| `src/scene/` | What every 3D scene shares |
| `src/components/gameboy/` | The 2D console: screen, hinge, buttons |
| `src/components/PageParts/` | What the console shows on each page |
| `src/content/` | Projects and timeline, in both languages |
| `messages/` | Every other text, in both languages |
| `docs/adr/` | The decisions behind the code, and why |

To change the projects or the timeline, edit the JSON files in `src/content/`. A test fails if one language is missing.

## Built with

Next.js, React, TypeScript, Tailwind CSS, next-intl, framer-motion and Resend. Music credits are in [`public/music/CREDITS.md`](public/music/CREDITS.md).
