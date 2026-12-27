# TT Games — site plan

The site is where every TimmieTooth game is shown, and the link to post when one of them is promoted. A visitor who lands on it should leave wanting to wishlist, play or follow. It is also a practice ground: how far a studio site can go when it is built with current AI tools.

This plan replaces the earlier one. Its goals stay the same (every game, roadmaps, films, an account that is a Tuffie), but nothing from the earlier build is kept: every page, component and line of logic is rewritten.

## Principles

- **One studio language.** Everything comes from the TT Games mark: molten gold, blood-red channels, drips, gems, dark metal. No effect belongs to a single game, so the site holds every game equally.
- **Dark, always.** OKLCH colours on near-black, gold for action, blood for heat. Fraunces for display, Geist for text, Geist Mono for labels.
- **Real captures only.** Every frame is from a build. No mock-ups, no concept art passed off as gameplay.
- **Games sell themselves.** Each game page follows the pattern that converts on Steam: trailer first, gameplay in the first seconds, short feature beats, screenshots, then story, progression and roadmap, with the call to action (wishlist, play, follow) never more than one scroll away.
- **Built for the platform.** Native `<dialog>`, popover, view transitions, scroll-driven animation and container queries before libraries. GSAP and Lenis only where the platform cannot do it yet.
- **Fast and kind.** AV1 with H.264 fallback, posters first, video only while visible, everything paused by the motion switch and by reduced motion, keyboard first.

## Phase 1 — now (no server needed)

| Area | What it is |
| --- | --- |
| Home | Shader hero, the studio trailer, the shelf of six games, the opening comic, Waterdrop, latest from the roadmap |
| Game pages | Unremembered, HnT, Zero Point: Recalled, Abyssal Slime, Överlev and the Waterdrop series. One trailer with chapters, story, progression, roadmap, status, wishlist and like |
| Trailers | One film per game, the studio film and the motion comic |
| Roadmap | Every dated milestone, filterable by game, plus each game's long plan |
| Studio | Who makes the games, how, and the devlog |
| Your Tuffie | The account. A molten companion hatches from an egg and grows as you follow the games: visiting, wishlisting, liking, watching trailers and reading letters. Saved in this browser |
| Inbox | Studio letters for Tuffie owners: what shipped and what is next. A new letter ships with each update; the header shows how many are unread |
| Trailers | Exactly one per game, 40 to 55 seconds, cut on the beat with sound: a fight in the first second, then menus, skill tree, level-ups, camp and boss, title and call to action |
| Play | Locked. No build address is shipped with the site. Play opens a door that asks for a Tuffie, a sign-in and a place in the alpha or beta round |
| Page change | The TT Games mark pours over the screen, drips and melts away |
| Press kit | Fact sheets, logo, key art, screenshots and films, free to use in coverage |
| Interaction | Molten menu curtain and card fan, pouring buttons, the molten cursor with labels, heated display type |

## Phase 2 — when the free services are connected

| Area | Needs |
| --- | --- |
| The door: sign-in and alpha/beta requests, with build addresses only for accounts that were let in | Supabase, `supabase/schema.sql` (tables, row-level security) and two public keys at build time. The games' own public pages have to be closed too |
| Accounts that follow you between devices | Supabase (free): Google sign-in and a `fans` table for the Tuffie, wishlist and likes |
| The wall (community posts) and personal messages | Supabase tables with moderation |
| Desk (edit roadmap, devlog and media without a deploy) | Supabase plus an owner role |
| Support pack | Stripe in test mode first; live only when there is something to sell |
| Newsletter and Discord | A provider and an invite link |

These were in the earlier plan as browser-only versions. A wall nobody else can read is not a wall, so they wait for the backend instead of being faked.

## Media pipeline

- `scripts/capture/` films the games: the web builds in a headless browser with a virtual clock, the Godot builds with the engine's own movie writer. Bots play through the real controls. Both give smooth 30 fps footage on a slow machine.
- `scripts/reel/trailers.py` cuts one trailer per game from `trailers_cut.py`: shots on the beat, captions from `type.cjs`, music and effects from `score.py` (rendered from code, so there is nothing to license) or the game's own.
- The result is AV1 with an H.264 fallback, and `src/data/trailers.json` with the start of every chapter.
