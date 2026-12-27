"use client"

import { cn } from "@/lib/cn"
import { useMotionPaused } from "@/lib/motion"
import { useVisible } from "@/lib/visible"
import { useEffect, useRef, useState } from "react"

const PAPER = 0.8
const things: [string, number, string][] = [
  ["Nothing", 0, ""],
  ["Copy paper, 10 × 10 cm", PAPER, "M-34 0h68l-9 -13h-68z"],
  ["A coffee bean", 0.13, "M-10 -4a10 7 0 0 1 20 0a10 6 0 0 1 -20 0z"],
  ["A drop of water", 0.05, "M0 -17c5 7 8 10 8 13a8 5 0 0 1 -16 0c0 -3 3 -6 8 -13z"],
  ["A mystery crumb", 0.37, "M-12 0l3 -10l9 -4l10 5l2 9z"],
]

/** Phone on a battery. The lean per gram and the shake follow the app's own test mode. */
export function ScaleDemo() {
  const root = useRef<HTMLDivElement>(null)
  const phone = useRef<SVGGElement>(null)
  const out = useRef<HTMLOutputElement>(null)
  const seen = useVisible(root)
  const still = useMotionPaused()
  const [step, setStep] = useState(0)
  const [thing, setThing] = useState(0)
  const [busy, setBusy] = useState(false)
  const live = useRef({ angle: 0, speed: 0, mean: 0, zero: 0, gram: 2.2, mass: 0, step: 0 })
  useEffect(() => {
    live.current.mass = things[thing][1]
    live.current.step = step
  }, [thing, step])

  useEffect(() => {
    if (!seen) return
    let id = 0
    let last = performance.now()
    let shown = 0
    const tick = (now: number) => {
      id = requestAnimationFrame(tick)
      const s = live.current
      const dt = Math.min(0.03, (now - last) / 1000)
      last = now
      // The seesaw settles like one: a stiff spring, a little friction and a table that is never quite still.
      const goal = 0.72 + 2.2 * s.mass
      s.speed += ((goal - s.angle) * 90 - s.speed * 7) * dt
      s.angle += s.speed * dt
      const read = s.angle + Math.sin(now / 37) * 0.012 + (Math.random() - 0.5) * 0.05
      s.mean += (read - s.mean) * Math.min(1, dt * 5)
      phone.current?.setAttribute("transform", `rotate(${((still ? goal : s.angle) - 0.72) * 4.5} 200 158)`)
      if (now - shown > 110 && out.current) {
        shown = now
        const g = Math.max(0, (s.mean - s.zero) / s.gram)
        out.current.textContent = s.step < 2 ? "–.––" : g.toFixed(2)
      }
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [seen, still])

  // Both lessons take a moment of standing still, as in the app.
  const learn = (what: "zero" | "gram") => {
    setBusy(true)
    window.setTimeout(() => {
      const s = live.current
      if (what === "zero") s.zero = s.mean
      else s.gram = (s.mean - s.zero) / PAPER
      setBusy(false)
      setStep(what === "zero" ? 1 : 2)
      if (what === "gram") setThing(4)
    }, 1600)
  }
  const [, , shape] = things[thing]
  return (
    <div ref={root} className="demo demo-scale">
      <svg viewBox="30 74 340 106" role="img" aria-label="A phone balancing on a battery">
        <g ref={phone}>
          <rect x="60" y="126" width="280" height="17" rx="8.5" fill="oklch(0.24 0.012 90)" stroke="oklch(0.45 0.02 90)" />
          <rect x="74" y="126" width="252" height="3" fill="var(--accent)" opacity="0.5" />
          <ellipse cx="290" cy="126" rx="26" ry="3.4" fill="none" stroke="var(--gold-2)" strokeWidth="1.5" />
          {shape ? <path key={thing} className="scale-thing" d={shape} transform="translate(290 126)" fill={["", "var(--paper)", "oklch(0.42 0.06 50)", "oklch(0.8 0.1 225)", "oklch(0.7 0.1 80)"][thing]} /> : null}
        </g>
        <circle cx="200" cy="158" r="15" fill="oklch(0.3 0.01 90)" stroke="var(--accent)" strokeWidth="2" />
        <circle cx="200" cy="158" r="5" fill="var(--accent)" />
        <path d="M40 174h320" stroke="var(--line-strong)" />
      </svg>
      <p className="scale-read">
        <output ref={out} aria-label="Weight in grams">
          –.––
        </output>{" "}
        g
      </p>
      <ol className="demo-tabs" aria-label="Steps">
        {["Tare", "Calibrate", "Weigh"].map((name, i) => (
          <li key={name} data-on={i === step || undefined} data-done={i < step || undefined}>
            {name}
          </li>
        ))}
      </ol>
      {step === 0 ? (
        <button type="button" className="btn btn-solid" disabled={busy} onClick={() => learn("zero")}>
          {busy ? "Hold still" : "Tare the empty phone"}
        </button>
      ) : step === 1 ? (
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className="btn" aria-pressed={thing === 1} onClick={() => setThing(1)} disabled={busy}>
            Lay the paper on it
          </button>
          <button type="button" className="btn btn-solid" disabled={busy || thing !== 1} onClick={() => learn("gram")}>
            {busy ? "Hold still" : "This is 0.80 g"}
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Weigh">
          {things.map(([name], i) => (
            <button key={name} type="button" className={cn("chip cursor-pointer")} aria-pressed={thing === i} onClick={() => setThing(i)}>
              {name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
