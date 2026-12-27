"use client"

import "./bench.css"
import { LoopVideo } from "@/components/media"
import { benches, type Arm } from "@/data/bench"
import { asset } from "@/lib/asset"
import { cn } from "@/lib/cn"
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react"

const picture = (arm: Arm, fit: number[]) => asset(`/media/bench/${arm.id}-${fit.join("-")}.avif`)
const fetched = new Set<string>()
/** Asks for a picture ahead of time, once. */
function ready(src: string) {
  if (fetched.has(src)) return
  fetched.add(src)
  const img = new Image()
  img.decoding = "async"
  img.src = src
}

const amount = (n: number, unit: string) => `${n > 0 ? "+" : "−"}${Math.abs(Math.round(n * 100) / 100)}${unit}`

/** The game's mod bench: pick a place on the weapon, try what fits there, and see what it does. */
export function ModBench({ game, accent }: { game: string; accent: string }) {
  const bench = benches[game]
  const [which, setWhich] = useState(0)
  const [slot, setSlot] = useState(0)
  const [fits, setFits] = useState<number[][]>(() => bench.arms.map((a) => a.slots.map(() => 0)))
  const [beat, setBeat] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const arm = bench.arms[which]
  const fit = fits[which]
  const place = arm.slots[slot]

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "500px 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // What one press away looks like is fetched while the hand is still moving.
  useEffect(() => {
    if (!near) return
    const later = window.setTimeout(() => {
      for (let p = 0; p <= place.parts.length; p++) ready(picture(arm, fit.with(slot, p)))
    }, 120)
    return () => window.clearTimeout(later)
  }, [near, arm, fit, slot, place])

  const choose = (part: number) => {
    const next = fit[slot] === part ? 0 : part
    setFits((all) => all.with(which, all[which].with(slot, next)))
    setBeat((b) => b + 1)
  }
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -9}deg`)
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`)
  }

  const totals = new Map<string, [number, string]>()
  arm.slots.forEach((s, i) => {
    if (fit[i]) for (const [stat, n, unit] of s.parts[fit[i] - 1].gives) totals.set(stat, [(totals.get(stat)?.[0] ?? 0) + n, unit])
  })
  const on = fit.filter(Boolean).length

  return (
    <section id="mods" className="section bench border-t border-[var(--line)]" aria-labelledby="mods-title" style={{ ["--accent" as string]: accent }}>
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 id="mods-title" className="title-md">
          {bench.title}
        </h2>
        <p className="max-w-[52ch] text-muted">{bench.line}</p>
      </div>
      <div className="wrap mt-8">
        <div className="bench-arms" role="group" aria-label="Weapon">
          {bench.arms.map((a, i) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={i === which}
              onClick={() => {
                setWhich(i)
                setSlot(0)
              }}
            >
              <span>{a.name}</span>
            </button>
          ))}
        </div>
        <div ref={stage} className="bench-stage" onPointerMove={tilt} onPointerLeave={(e) => (e.currentTarget.style.setProperty("--rx", "0deg"), e.currentTarget.style.setProperty("--ry", "0deg"))}>
          <div className="bench-model" data-tall={arm.tall}>
            {near ? (
              <>
                {/* The weapon as it is now. The key only changes with the weapon, so a new part swaps in without a blink. */}
                {/* eslint-disable-next-line @next/next/no-img-element -- transparent AVIF, already sized */}
                <img key={arm.id} src={picture(arm, fit)} alt={`${arm.name} with ${on ? arm.slots.flatMap((s, i) => (fit[i] ? [s.parts[fit[i] - 1].name] : [])).join(", ") : "nothing fitted"}`} width={1400} height={620} decoding="async" />
                {beat ? (
                  <span key={beat} className="bench-spark" style={{ left: `${place.x}%`, top: `${place.y}%` }} aria-hidden>
                    {Array.from({ length: 9 }, (_, i) => (
                      <i key={i} style={{ "--a": `${i * 40 + 12}deg`, "--d": `${3 + ((i * 7) % 5)}rem` } as CSSProperties} />
                    ))}
                  </span>
                ) : null}
              </>
            ) : null}
            {arm.slots.map((s, i) => (
              <button key={s.name} type="button" className="bench-spot" style={{ left: `${s.x}%`, top: `${s.y}%` }} aria-pressed={i === slot} data-fitted={fit[i] ? "" : undefined} onClick={() => setSlot(i)}>
                <i aria-hidden />
                <span>{s.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bench-tray">
          <div>
            <h3>{place.name}</h3>
            <ul key={`${arm.id}${slot}`}>
              {place.parts.map((p, i) => (
                <li key={p.name}>
                  <button type="button" className={cn("bench-part", fit[slot] === i + 1 && "is-on")} aria-pressed={fit[slot] === i + 1} onPointerEnter={() => ready(picture(arm, fit.with(slot, i + 1)))} onClick={() => choose(i + 1)}>
                    <strong>{p.name}</strong>
                    <span>{p.line}</span>
                    <small>
                      {p.gives.map(([stat, n, unit]) => (
                        <b key={stat} data-down={(stat === "Spread" ? -n : n) < 0 || undefined}>
                          {stat} {amount(n, unit)}
                        </b>
                      ))}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="bench-sum" aria-live="polite">
            <h3>
              {on} of {arm.slots.length} fitted
            </h3>
            {on ? (
              <dl>
                {[...totals].map(([stat, [n, unit]]) => (
                  <div key={stat}>
                    <dt>{stat}</dt>
                    <dd key={n} data-down={(stat === "Spread" ? -n : n) < 0 || undefined}>
                      {amount(n, unit)}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p>The {arm.name.toLowerCase()} is bare. Pick a place on it, then a part.</p>
            )}
          </div>
        </div>

        {bench.film ? (
          <figure className="mt-10">
            <div className="frame aspect-[2/1] w-full">
              <LoopVideo base={bench.film.base} label={bench.film.line} />
            </div>
            <figcaption className="mt-3 text-muted">{bench.film.line}</figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  )
}
