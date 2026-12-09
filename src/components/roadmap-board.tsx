"use client"

import { PlanSteps } from "@/components/plan-steps"
import { useStudio } from "@/components/studio"
import { entries, mergeRoadmap, plans, prettyDate } from "@/data/catalog"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect } from "react"

const filters = [
  { id: "all", label: "Everything", ids: null },
  { id: "unremembered", label: "Unremembered", ids: ["unremembered"] },
  { id: "hnt", label: "HnT", ids: ["hnt"] },
  { id: "waterdrop", label: "Waterdrop Survivor", ids: ["core", "remnant", "v4", "sandbox"] },
  { id: "v4", label: "V4 Native", ids: ["v4"] },
  { id: "overlev", label: "Överlev", ids: ["overlev"] },
] as const

const linkFor = (gameId: string) => {
  const e = entries.find((x) => x.id === gameId)
  if (!e) return "/games"
  return e.series ? `/games/waterdrop#${gameId === "core" ? "choose-your-form" : gameId === "v4" ? "v4-blueprint" : gameId}` : `/games/${gameId}`
}

export function RoadmapBoard() {
  const { root, readRoadmap } = useStudio()
  const params = useSearchParams()
  const router = useRouter()
  const path = usePathname()
  useEffect(() => {
    readRoadmap()
  }, [readRoadmap])

  const current = filters.find((f) => f.id === params.get("game")) ?? filters[0]
  const ids: readonly string[] | null = current.ids
  const rows = mergeRoadmap(root.desk.roadmap).filter((row) => !ids || ids.includes(row.gameId))
  const shownPlans = plans.filter((p) => !ids || ids.includes(p.gameId))

  // Group by year-month for the timeline.
  const groups = new Map<string, typeof rows>()
  for (const row of rows) {
    const key = row.date ? row.date.slice(0, 7) : "undated"
    groups.set(key, [...(groups.get(key) ?? []), row])
  }
  const monthName = (key: string) => {
    if (key === "undated") return "No date yet"
    const [y, m] = key.split("-").map(Number)
    return `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${y}`
  }

  return (
    <>
      <div className="wrap sticky top-[var(--header-h)] z-20 -mx-0 mb-12 border-y border-[var(--line)] bg-[oklch(0.12_0.006_60/.86)] py-3 backdrop-blur-md">
        <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none]" aria-label="Filter by game">
          {filters.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                className="chip cursor-pointer hover:text-paper"
                aria-pressed={f.id === current.id}
                onClick={() => router.replace(f.id === "all" ? path : `${path}?game=${f.id}`, { scroll: false })}
              >
                {f.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="wrap grid gap-16 lg:grid-cols-[1.35fr_1fr]">
        <section aria-labelledby="timeline">
          <h2 id="timeline" className="sr-only">
            Timeline
          </h2>
          {[...groups.entries()].map(([key, list]) => (
            <div key={key} className="grid gap-6 border-t border-[var(--line)] py-10 md:grid-cols-[10rem_1fr]">
              <h3 className="display text-2xl text-paper/80 md:sticky md:top-[calc(var(--header-h)+5rem)] md:self-start">{monthName(key)}</h3>
              <ol className="space-y-10">
                {list.map((row) => {
                  const game = entries.find((e) => e.id === row.gameId)
                  return (
                    <li key={row.id} className="reveal-up">
                      <p className="flex flex-wrap items-center gap-3">
                        <time className="kicker" dateTime={row.date ?? undefined}>
                          {prettyDate(row.date)}
                        </time>
                        <Link href={linkFor(row.gameId)} className="chip hover:text-paper" style={{ borderColor: game?.accent }}>
                          <span className="dot" style={{ color: game?.accent }} />
                          {game?.title ?? row.gameId}
                        </Link>
                        <span className={`chip status-${row.status}`}>{row.status}</span>
                      </p>
                      <h4 className="display mt-3 text-3xl">{row.title}</h4>
                      <p className="prose-measure mt-3 text-muted">{row.detail}</p>
                      <p className="mt-3 text-sm">
                        <span className="kicker mr-2 text-dim">Next</span>
                        {row.next}
                      </p>
                    </li>
                  )
                })}
              </ol>
            </div>
          ))}
          {rows.length === 0 ? <p className="text-muted">Nothing dated for this game yet.</p> : null}
        </section>

        <aside aria-labelledby="plans" className="space-y-10">
          <h2 id="plans" className="title-sm">
            Long plans
          </h2>
          {shownPlans.map((plan) => {
            const game = entries.find((e) => e.id === plan.gameId)
            return (
              <section key={plan.gameId} className="plate p-6 md:p-8" aria-label={plan.title}>
                <p className="kicker" style={{ color: game?.accent }}>
                  {plan.title}
                </p>
                <p className="mt-2 text-sm text-muted">{plan.caption}</p>
                <PlanSteps plan={plan} accent={game?.accent ?? "var(--gold)"} />
              </section>
            )
          })}
        </aside>
      </div>
    </>
  )
}
