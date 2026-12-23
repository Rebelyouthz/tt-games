"use client"

import { asset } from "@/lib/asset"
import { cn } from "@/lib/cn"
import { useRef, useState, type CSSProperties } from "react"

/* ───────────── AI Slop Detector ───────────── */

type Trace = [what: string, found: string, mark: "yes" | "no" | "blank"]
const reports: { answer: string; line: string; tone: string; traces: Trace[] }[] = [
  {
    answer: "AI indicators detected",
    line: "Traces of a machine were found. Read them before you decide.",
    tone: "var(--stop)",
    traces: [
      ["Papers with the file", "None came with it", "blank"],
      ["What the poster says", "Nothing about AI", "no"],
      ["The picture", "A sign changes its letters between two frames", "yes"],
      ["The sound", "No room behind the voice", "yes"],
    ],
  },
  {
    answer: "No clear AI indicators",
    line: "Nothing was found. That does not prove a camera was there.",
    tone: "var(--paper)",
    traces: [
      ["Papers with the file", "None came with it", "blank"],
      ["What the poster says", "Nothing about AI", "no"],
      ["The picture", "Nothing found", "no"],
      ["The sound", "Nothing found", "no"],
    ],
  },
  {
    answer: "Inconclusive",
    line: "Too little to go on. A better copy of the clip might help.",
    tone: "var(--gold-2)",
    traces: [
      ["Papers with the file", "Stripped by the site", "blank"],
      ["What the poster says", "Nothing about AI", "no"],
      ["The picture", "Too compressed to read", "blank"],
      ["The sound", "Music only", "blank"],
    ],
  },
  {
    answer: "AI use disclosed",
    line: "The one who posted it says so.",
    tone: "var(--gold)",
    traces: [
      ["Papers with the file", "None came with it", "blank"],
      ["What the poster says", "Marked as made with AI", "yes"],
      ["The picture", "Not needed", "blank"],
      ["The sound", "Not needed", "blank"],
    ],
  },
  {
    answer: "Verified AI provenance",
    line: "The file carries a signed record of the tool that made it.",
    tone: "var(--accent)",
    traces: [
      ["Papers with the file", "Signed record, signature holds", "yes"],
      ["What the poster says", "Nothing about AI", "no"],
      ["The picture", "Not needed", "blank"],
      ["The sound", "Not needed", "blank"],
    ],
  },
]

export function SlopDemo() {
  const [n, setN] = useState(0)
  const r = reports[n]
  return (
    <div className="demo demo-slop" style={{ ["--tone" as string]: r.tone }}>
      <div className="slop-clip" style={{ backgroundImage: `url(${asset("/media/loops/abyssal-slime.webp")})` }}>
        <div className="slop-glass" key={n}>
          <i aria-hidden />
          <p className="text-sm text-muted">Sample report</p>
          <p className="slop-answer" role="status">
            {r.answer}
          </p>
          <p>{r.line}</p>
          <ul>
            {r.traces.map(([what, found, mark], i) => (
              <li key={what} data-mark={mark} style={{ animationDelay: `${0.35 + i * 0.16}s` }}>
                <span>{what}</span>
                <span>{found}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Answers">
        {reports.map((x, i) => (
          <button key={x.answer} type="button" className="chip cursor-pointer" aria-pressed={i === n} onClick={() => setN(i)}>
            {x.answer}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ───────────── The Maker ───────────── */

// The Maker's own two wheels.
const wheels = [
  ["2D/3D master RPG", "Realistic blood simulator", "Action roguelite", "AI app builder", "Physics ragdoll sandbox", "Rhythm combat arena", "Cozy farm simulator", "Cyber hacking platform", "Multi-tenant marketplace", "Vector particle engine", "Turn-based tactic deck", "Browser testing tool"],
  ["realistic blood splatter", "fluid hydrodynamics", "soft-body deformation", "rigid ragdoll physics", "aerodynamic flight", "a particle gravity well", "destructible voxels", "thermal heat", "acoustic waves", "light under the skin"],
]

export function MakerDemo() {
  const [at, setAt] = useState([5, 1])
  const [held, setHeld] = useState([false, false])
  const [spins, setSpins] = useState(0)
  const spin = () => {
    // Always onward by at least one full turn, so a wheel never runs backwards.
    setAt((a) => a.map((v, i) => (held[i] ? v : v + wheels[i].length + 1 + Math.floor(Math.random() * (wheels[i].length - 1)))))
    setSpins(spins + 1)
  }
  return (
    <div className="demo demo-maker">
      <div className="maker-reels">
        {wheels.map((list, i) => {
          const base = Math.max(0, at[i] - list.length * 2 - 1)
          return (
            <div key={i} className="maker-reel" data-held={held[i] || undefined}>
              <div className="maker-window">
                <div className="maker-roll" style={{ ["--n" as string]: at[i], transitionDuration: `${1.5 + i * 0.6}s` }}>
                  {Array.from({ length: list.length * 2 + 4 }, (_, k) => base + k).map((k) => (
                    <span key={k} style={{ ["--k" as string]: k }} aria-hidden={k !== at[i]}>
                      {list[k % list.length]}
                    </span>
                  ))}
                </div>
              </div>
              <button type="button" className="chip cursor-pointer" aria-pressed={held[i]} onClick={() => setHeld(held.map((h, k) => (k === i ? !h : h)))}>
                {held[i] ? "Held" : "Hold"}
              </button>
            </div>
          )
        })}
      </div>
      <button type="button" className="btn btn-solid" onClick={spin} disabled={held.every(Boolean)}>
        Spin
      </button>
      <p key={spins} className="maker-idea" role="status">
        {wheels[0][at[0] % 12]}, built around {wheels[1][at[1] % 10]}.
      </p>
    </div>
  )
}

/* ───────────── Skepnad ───────────── */

const figures: [string, string][] = [
  ["dragon", "The dragon"],
  ["astronaut", "The astronaut"],
  ["pirate", "The pirate"],
  ["wizard", "The wizard"],
  ["pumpkin", "The lantern"],
  ["robot", "The robot"],
]

export function FigureDemo() {
  const [now, setNow] = useState(0)
  const [was, setWas] = useState(-1)
  const box = useRef<HTMLDivElement>(null)
  const src = (f: string) => asset(`/media/apps/skepnad-${f}.webp`)
  const pick = (i: number) => {
    if (i === now) return
    // The new face waits until it can be painted, so the blade never uncovers an empty picture.
    const img = new Image()
    img.src = src(figures[i][0])
    void img
      .decode()
      .catch(() => {})
      .then(() => {
        setWas(now)
        setNow(i)
      })
  }
  return (
    <div className="demo demo-faces">
      <div ref={box} className="faces-stage">
        {was >= 0 ? (
          // eslint-disable-next-line @next/next/no-img-element -- already sized
          <img src={src(figures[was][0])} alt="" width={1280} height={720} />
        ) : null}
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized */}
        <img key={now} className={cn(was >= 0 && "is-new")} src={src(figures[now][0])} alt={`${figures[now][1]}, in Skepnad`} width={1280} height={720} loading="lazy" />
      </div>
      <div className="faces-row" role="group" aria-label="Figures">
        {figures.map(([f, name], i) => (
          <button key={f} type="button" aria-pressed={i === now} onClick={() => pick(i)} style={{ backgroundImage: `url(${asset(`/media/apps/skepnad-${f}-s.webp`)})` } as CSSProperties}>
            <span>{name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
