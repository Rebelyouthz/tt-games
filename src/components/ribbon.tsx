"use client"

import { entries, plans, roadmapSeed, type PlanStep } from "@/data/catalog"
import { gameOrder, seriesIds } from "@/data/games"
import { prettyDate } from "@/lib/dates"
import { cn } from "@/lib/cn"
import Link from "next/link"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"

const linkFor = (id: string) => (id === "v4" ? "/games/waterdrop#v4-blueprint" : id === "core" ? "/games/waterdrop#choose-your-form" : seriesIds.includes(id) ? `/games/waterdrop#${id}` : `/games/${id}`)
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const longMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const words = { done: "Done", now: "Now", next: "Next", later: "Later" } as const

type Bead = {
  key: string
  gameId: string
  title: string
  detail: string
  state: PlanStep["state"]
  /** What stands over the card: a date, or how near the step is. */
  when: string
  dateTime?: string
  /** The scrubber stop this bead belongs to, and the big word that hangs where the stop begins. */
  stop: string
  long: string
  first?: boolean
}

/** Everything poured so far, oldest first, then what is being poured now and what comes after. */
function beadsFor(ids: readonly string[] | null) {
  const mine = (id: string) => !ids || ids.includes(id)
  const rank = (id: string) => gameOrder.indexOf(seriesIds.includes(id) ? "core" : id)
  const steps = plans.filter((p) => mine(p.gameId)).sort((a, b) => rank(a.gameId) - rank(b.gameId)).flatMap((p) => p.steps.map((s) => ({ ...s, gameId: p.gameId })))
  const step = (s: (typeof steps)[number]): Bead => ({ key: `${s.gameId}-${s.id}`, gameId: s.gameId, title: s.title, detail: s.detail, state: s.state, when: words[s.state], stop: words[s.state], long: words[s.state] })
  const dated = roadmapSeed
    .filter((r) => r.date && mine(r.gameId))
    .sort((a, b) => a.date!.localeCompare(b.date!))
    .map((r): Bead => {
      const m = Number(r.date!.slice(5, 7)) - 1
      return { key: r.id, gameId: r.gameId, title: r.title, detail: r.detail, state: "done", when: prettyDate(r.date), dateTime: r.date!, stop: months[m], long: longMonths[m] }
    })
  // With one game picked its finished steps are shown too; they have no date, so they stand first.
  const done = ids ? steps.filter((s) => s.state === "done").map(step) : []
  const ahead = steps.filter((s) => s.state === "now" || s.state === "next")
  const later = steps.filter((s) => s.state === "later")
  const list = [...done, ...dated, ...ahead.filter((s) => s.state === "now").map(step), ...ahead.filter((s) => s.state === "next").map(step), ...(ids ? later.map(step) : [])]
  let last = ""
  for (const b of list) {
    b.first = b.stop !== last
    last = b.stop
  }
  return { list, more: ids ? 0 : later.length }
}

/**
 * The year as one band of poured gold. Finished work hangs from it by date, the end of the pour is
 * where the work is now, and what is planned waits past it in an empty mould. It is an ordinary
 * sideways scroller: swipe it, drag it with a mouse, use the arrow keys or press a stop below.
 */
export function Ribbon({ ids, label }: { ids: readonly string[] | null; label: string }) {
  const { list, more } = useMemo(() => beadsFor(ids), [ids])
  // The pour ends at the last finished bead; the first one after it is where the scroller opens.
  const edge = list.findLastIndex((b) => b.state === "done")
  const open = Math.min(edge + 1, list.length - 1)
  const box = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(open)
  const drag = useRef<{ x: number; left: number; v: number; t: number; moved: boolean } | null>(null)
  const items = () => [...(box.current?.querySelectorAll<HTMLElement>("[data-bead]") ?? [])]
  const middle = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2 - box.current!.clientWidth / 2

  const to = (k: number) => {
    const el = items()[Math.max(0, Math.min(list.length - 1, k))]
    if (el) box.current?.scrollTo({ left: middle(el), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  }

  useLayoutEffect(() => {
    const el = items()[open]
    if (el) box.current!.scrollLeft = middle(el)
  }, [open])

  useEffect(() => {
    // The bead that crosses a thin slice down the middle is the one the stops below point at.
    const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAt(Number((e.target as HTMLElement).dataset.bead))), { root: box.current, rootMargin: "0px -49%" })
    items().forEach((el) => seen.observe(el))
    return () => seen.disconnect()
  }, [list])

  const stops = list.flatMap((b, k) => (b.first ? [{ name: b.stop, k, dots: list.filter((x) => x.stop === b.stop) }] : []))
  const here = stops.findLast((s) => s.k <= at)

  return (
    <section className="ribbon" aria-label={label}>
      <div
        ref={box}
        className="ribbon-box"
        role="region"
        aria-label={`${label}, oldest to newest`}
        tabIndex={0}
        data-lenis-prevent-horizontal
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button) return
          drag.current = { x: e.clientX, left: box.current!.scrollLeft, v: 0, t: e.timeStamp, moved: false }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const go = d.x - e.clientX
          if (!d.moved && Math.abs(go) < 5) return
          if (!d.moved) {
            d.moved = true
            box.current!.dataset.drag = "true"
            box.current!.setPointerCapture(e.pointerId)
          }
          const before = box.current!.scrollLeft
          box.current!.scrollLeft = d.left + go
          d.v = 0.7 * d.v + (0.3 * (box.current!.scrollLeft - before)) / Math.max(1, e.timeStamp - d.t)
          d.t = e.timeStamp
        }}
        onPointerUp={(e) => {
          const d = drag.current
          drag.current = null
          if (!d?.moved) return
          delete box.current!.dataset.drag
          const flick = e.timeStamp - d.t < 60 ? d.v * 320 : 0
          const goal = box.current!.scrollLeft + flick
          const near = items().reduce((best, el, k, all) => (Math.abs(middle(el) - goal) < Math.abs(middle(all[best]) - goal) ? k : best), 0)
          to(near)
        }}
        onPointerCancel={() => {
          drag.current = null
          delete box.current!.dataset.drag
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        <ol className="ribbon-row">
          {list.map((b, k) => {
            const game = entries.find((x) => x.id === b.gameId)
            return (
              <li key={b.key} data-bead={k} data-state={b.state} data-edge={k === edge || undefined} className={cn("bead", k % 2 ? "is-under" : "is-over")} style={{ ["--accent" as string]: game?.accent }}>
                {b.first ? (
                  <p className="bead-stop" aria-hidden>
                    {b.long}
                  </p>
                ) : null}
                <article className="bead-card">
                  <p className="bead-top">
                    <Link href={linkFor(b.gameId)} draggable={false}>
                      {game?.title ?? b.gameId}
                    </Link>
                    {b.dateTime ? <time dateTime={b.dateTime}>{b.when}</time> : <span>{b.when}</span>}
                  </p>
                  <h3 className="display">{b.title}</h3>
                  <p className="bead-text">{b.detail}</p>
                </article>
              </li>
            )
          })}
          {more ? (
            <li className="bead bead-more is-over" data-state="later">
              <p>
                <span className="display">{more} more</span>
                <span>steps after these. Pick a game to see its own.</span>
              </p>
            </li>
          ) : null}
        </ol>
      </div>
      <div className="ribbon-stops wrap">
        <button type="button" className="btn deck-step" onClick={() => to(at - 1)} disabled={at === 0} aria-label="Earlier">
          ←
        </button>
        <ul>
          {stops.map((s) => (
            <li key={s.name}>
              <button type="button" onClick={() => to(s.k)} aria-current={s === here || undefined}>
                <span className="stop-dots" aria-hidden>
                  {s.dots.slice(0, 6).map((d) => (
                    <i key={d.key} style={{ background: entries.find((x) => x.id === d.gameId)?.accent }} />
                  ))}
                </span>
                {s.name}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn deck-step" onClick={() => to(at + 1)} disabled={at === list.length - 1} aria-label="Later">
          →
        </button>
      </div>
    </section>
  )
}
