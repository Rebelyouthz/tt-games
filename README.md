# TT Games

The studio site for TimmieTooth Games: Unremembered, HnT, Överlev and the Waterdrop Survivor series, with trailers, highlights, roadmaps and your Tuffie.

The plan is in [docs/PLAN.md](docs/PLAN.md).

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` and `npx eslint src` must stay clean.

## Publish

`npm run build:pages` writes a static copy to `out/`. That folder is what the `gh-pages` branch holds, served at https://rebelyouthz.github.io/tt-games/.

## Stack

Next.js (App Router) and React, Tailwind CSS 4 with OKLCH tokens in `src/app/globals.css`, GSAP and Lenis for the few things the platform cannot do yet. No other runtime libraries.

## Where things are

| Path | What |
| --- | --- |
| `src/data/` | Games, roadmap, Waterdrop eras, studio letters, the opening comic |
| `src/lib/fan.ts` | The visitor's account, Tuffie, wishlist, likes and read letters (saved in the browser) |
| `src/components/fx.tsx` | Molten cursor and molten type |
| `src/components/tuffie.tsx` | The Tuffie, drawn in SVG |
| `scripts/capture/` | Bots that film the games: web builds on a virtual clock, Godot builds with the engine's movie writer |
| `scripts/reel/` | `trailers.py` cuts one trailer per game with sound, `loop.sh` the hero loops, `build.sh` the motion comic |
| `supabase/schema.sql` | Accounts and alpha/beta access: tables and row-level security |
| `scripts/drips.mjs` | Draws the drip masks used by the menu and the buttons |
