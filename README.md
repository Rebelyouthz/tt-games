# TT Games

The studio site for TimmieTooth Games: Zero Point: Recalled, Abyssal Slime, Unremembered, Waterdrop Survivor, HnT and Överlev, with trailers, highlights, roadmaps and your Tuffie.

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
| `src/data/tuffie.ts` | What a Tuffie eats, wears and lives in, the daily errands and the hidden gems |
| `src/lib/studio.ts` | The server: sign-in, the Tuffie's copy, the visit tally. Off until its keys exist, see [docs/SERVER.md](docs/SERVER.md) |
| `src/components/{wall,desk,rack,gold-rain}.tsx` | The wall, the owner's numbers, the trailer rack, the mini-game |
| `src/components/fx.tsx` | Molten cursor and molten type |
| `src/components/tuffie.tsx` | The Tuffie, drawn in SVG |
| `scripts/capture/` | Bots that film the games: web builds on a virtual clock, Godot builds with the engine's movie writer |
| `scripts/reel/` | `trailers.py` cuts one trailer per game with sound, `sting.cjs` the logo opening for YouTube, `shorts.py` the upright YouTube Shorts, `thumbs.sh` the small stills for tabs and cases, `loop.sh` the hero loops, `build.sh` the motion comic |
| `supabase/` | The database: tables and rules, and `test.sh`, which tries to break them |
| `scripts/drips.mjs` | Draws the drip masks used by the menu and the buttons |
