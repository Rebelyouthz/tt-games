"use client"

import "./menus.css"
import type { Shot } from "@/data/depth"
import { asset } from "@/lib/asset"
import { useRef, useState } from "react"

/** The game's real screens, as large as they fit. Swipe, use the names, or press one to see it whole. */
export function Menus({ title, shots, accent }: { title: string; shots: Shot[]; accent: string }) {
  const row = useRef<HTMLUListElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [now, setNow] = useState(0)
  const [big, setBig] = useState<number | null>(null)

  const go = (i: number) => {
    const el = row.current
    const item = el?.children[i] as HTMLElement | undefined
    if (el && item) el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.clientWidth) / 2, behavior: "smooth" })
  }
  const frame = useRef(0)
  const follow = () => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const el = row.current
      if (!el) return
      const mid = el.scrollLeft + el.clientWidth / 2
      let best = 0
      let dist = Infinity
      ;[...el.children].forEach((c, i) => {
        const item = c as HTMLElement
        const d = Math.abs(item.offsetLeft + item.clientWidth / 2 - mid)
        if (d < dist) [dist, best] = [d, i]
      })
      setNow(best)
    })
  }
  const step = (d: number) => setBig((i) => ((i ?? 0) + d + shots.length) % shots.length)
  const show = shots[big ?? 0]

  return (
    <section id="menus" className="section border-t border-[var(--line)]" aria-labelledby="menus-title" style={{ ["--accent" as string]: accent }}>
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h2 id="menus-title" className="title-md">
          Inside the menus
        </h2>
        <ol className="menus-names">
          {shots.map((s, i) => (
            <li key={s.name}>
              <button type="button" aria-current={i === now || undefined} onClick={() => go(i)}>
                {s.name}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <ul ref={row} className="menus-row" onScroll={follow} tabIndex={0} aria-label={`${title}, menus`}>
        {shots.map((s, i) => (
          <li key={s.src} data-now={i === now || undefined}>
            <button
              type="button"
              data-cursor="Open"
              aria-label={`${s.name}, full size`}
              onClick={() => {
                setBig(i)
                dialog.current?.showModal()
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- its own srcset */}
              <img src={asset(`${s.src}.webp`)} srcSet={`${asset(`${s.src}-s.webp`)} 800w, ${asset(`${s.src}.webp`)} 1600w`} sizes="(min-width: 64rem) 62vw, 88vw" alt={`${title}: ${s.name}`} width={1600} height={900} loading="lazy" decoding="async" />
            </button>
            <p>
              <strong>{s.name}</strong> {s.note}
            </p>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="modal"
        aria-label={`${title}, menus`}
        data-lenis-prevent
        onClose={() => setBig(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1)
          if (e.key === "ArrowLeft") step(-1)
        }}
        {...({ closedby: "any" } as object)}
      >
        {big !== null ? (
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element -- natural size in the dialog */}
            <img src={asset(`${show.src}.webp`)} alt={`${title}: ${show.name}`} className="mx-auto max-h-[80dvh] w-auto object-contain" />
            <figcaption className="flex items-center gap-2 border-t border-[var(--line)] p-3">
              <span className="mr-auto text-sm text-muted">
                <strong className="text-paper">{show.name}.</strong> {show.note}
              </span>
              <button type="button" className="btn min-h-11 px-4 py-2" onClick={() => step(-1)} aria-label="Previous">
                ‹
              </button>
              <button type="button" className="btn min-h-11 px-4 py-2" onClick={() => step(1)} aria-label="Next">
                ›
              </button>
              <button type="button" className="btn min-h-11 px-4 py-2" onClick={() => dialog.current?.close()} autoFocus>
                Close
              </button>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </section>
  )
}
