"use client"

import { Ribbon } from "@/components/ribbon"
import { plans } from "@/data/catalog"
import { games, seriesIds } from "@/data/games"
import { thumb } from "@/lib/asset"
import { playClick } from "@/lib/audio"
import { cn } from "@/lib/cn"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

type Filter = { id: string; label: string; ids: string[] | null; accent: string; loop?: string }
const filters: Filter[] = [
  { id: "all", label: "Everything", ids: null, accent: "var(--gold)" },
  ...games.map((g) => ({ id: g.id === "core" ? "waterdrop" : g.id, label: g.title, ids: g.id === "core" ? seriesIds : [g.id], accent: g.accent, loop: g.loop })),
]

/** The roadmap: pick a game, or all of them, and pull its year past. */
export function RoadmapBoard() {
  const params = useSearchParams()
  const router = useRouter()
  const path = usePathname()
  const current = filters.find((f) => f.id === params.get("game")) ?? filters[0]
  const plan = current.ids ? plans.find((p) => current.ids!.includes(p.gameId)) : null

  return (
    <>
      <ul className="deck-index road-index" aria-label="Choose a game">
        {filters.map((f) => (
          <li key={f.id}>
            <button
              type="button"
              className={cn("deck-tab", f === current && "is-on")}
              style={{ ["--accent" as string]: f.accent }}
              aria-pressed={f === current}
              onClick={() => {
                playClick()
                router.replace(f.id === "all" ? path : `${path}?game=${f.id}`, { scroll: false })
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {f.loop ? <img src={thumb(f.loop)} alt="" loading="lazy" draggable={false} /> : null}
              <span>{f.label}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="wrap mt-5 min-h-[1.6em] text-center text-muted">{plan?.caption ?? "What is finished, what is being poured, and what comes after it."}</p>
      <h2 className="sr-only">{current.id === "all" ? "Every game" : current.label}</h2>
      <Ribbon key={current.id} ids={current.ids} label={current.id === "all" ? "Roadmap" : `Roadmap, ${current.label}`} />
    </>
  )
}
