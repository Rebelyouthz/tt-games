import type { Blade } from "@/components/blades"
import { apps } from "@/data/apps"
import { gameTrailers } from "@/data/films"
import { games } from "@/data/games"
import { eras } from "@/data/waterdrop"

/** The slices of the Games menu. */
export const gameBlades: Blade[] = games.map((g) => ({ id: g.id, href: g.href, title: g.title, note: g.kicker, accent: g.accent, mark: g.chapter, loop: g.loop }))

/** Everything that is not a game, one line each. The Studio menu, the full menu and the footer share it. */
export const studioBlades: Blade[] = [
  { id: "roadmap", href: "/roadmap", title: "Roadmap", note: "What is done and what is next", accent: "var(--gold)", mark: "→" },
  { id: "apps", href: "/apps", title: "The apps", note: "Clip, animate, weigh, become a dragon", accent: "var(--water)", mark: "⌘\uFE0E" },
  { id: "studio", href: "/studio", title: "The studio", note: "Who makes this, and how", accent: "var(--ember)", mark: "T" },
  { id: "tuffie", href: "/tuffie", title: "Your Tuffie", note: "Feed it, dress it, play with it", accent: "var(--moss)", mark: "◆" },
  { id: "wall", href: "/wall", title: "The wall", note: "Pin a note, read the others", accent: "var(--night)", mark: "✎\uFE0E" },
  { id: "inbox", href: "/inbox", title: "Inbox", note: "Letters, and a line to the studio", accent: "var(--parchment)", mark: "✉\uFE0E" },
  { id: "press", href: "/press", title: "Press kit", note: "Logos, stills and facts", accent: "var(--parchment)", mark: "¶" },
  { id: "teaser", href: "/teaser", title: "The shelf", note: "Every title and its folders", accent: "var(--blood)", mark: "≡" },
]

export type Jump = { href: string; title: string; group: "Games" | "Trailers" | "Apps" | "Pages" | "Waterdrop builds"; note: string }

/** Everything the jump box can find. */
export const jumps: Jump[] = [
  ...games.map((g): Jump => ({ href: g.href, title: g.title, group: "Games", note: g.kicker })),
  ...gameTrailers.map((t): Jump => ({ href: `${t.href}#trailer`, title: `${t.title} trailer`, group: "Trailers", note: t.length })),
  { href: "/reel", title: "All trailers", group: "Trailers", note: "One film per game" },
  { href: "/games", title: "All games", group: "Pages", note: "The whole list" },
  ...studioBlades.map((b): Jump => ({ href: b.href, title: b.title, group: "Pages", note: b.note })),
  ...apps.map((a): Jump => ({ href: `/apps/${a.slug}`, title: a.title, group: "Apps", note: a.line })),
  ...games.filter((g) => g.id !== "core").map((g): Jump => ({ href: `${g.href}#roadmap`, title: `${g.title} roadmap`, group: "Pages", note: "Done, and next" })),
  ...eras.map((e): Jump => ({ href: `/games/waterdrop#${e.anchor}`, title: e.title.split(":")[0], group: "Waterdrop builds", note: e.span })),
]
