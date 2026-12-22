import { getEntry } from "@/data/catalog"
import { gameOrder } from "@/data/games"
import { pitches } from "@/data/pitch"
import trailers from "@/data/trailers.json"
import { clock } from "@/lib/dates"

const lengths = trailers as Record<string, { length: number } | undefined>

export type Trailer = { id: string; base: string; title: string; href: string; length: string; hook: string; accent: string }

/** One trailer per game, in the order they are cut. Files that do not exist yet are left out. */
export const gameTrailers: Trailer[] = gameOrder.flatMap((id) => {
  const pitch = pitches.find((p) => p.id === id)
  const game = getEntry(id)
  const info = pitch && lengths[pitch.trailer]
  if (!pitch || !game || !info) return []
  return [{ id, base: `/media/film/${pitch.trailer}-trailer`, title: game.title, href: id === "core" ? "/games/waterdrop" : `/games/${id}`, length: clock(info.length), hook: pitch.hook, accent: game.accent }]
})

/** The studio film: every game in one cut. */
export const studioFilm = { ready: Boolean(lengths.studio), base: "/media/film/studio-trailer", title: "TT Games, all of it", length: clock(lengths.studio?.length ?? 0) }

/** What the rack holds: the studio film first once it is cut, then one case per game. */
export const rack: Trailer[] = [
  ...(studioFilm.ready ? [{ id: "studio", base: studioFilm.base, title: "All six", href: "/games", length: studioFilm.length, hook: "Every game in one cut.", accent: "var(--gold)" }] : []),
  ...gameTrailers,
]
