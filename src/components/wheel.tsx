"use client"

import "./wheel.css"
import { cn } from "@/lib/cn"
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react"

/** One skill: b branch, n name, c cost, d what it does, r what it needs, m ranks, k keystone, s small. */
type Node = { id: string; b: number; n: string; c: number; d: string; r: string[]; m?: number; k?: 1; s?: 1 }
/** `any`: one of the skills a node asks for is enough. `unit`: what the hub counts. */
type Tree = { branches: [name: string, color: string][]; nodes: Node[]; any?: boolean; unit?: [one: string, many: string] }
type Picks = Record<string, number>

const load: Record<string, () => Promise<{ default: unknown }>> = {
  "zero-point": () => import("@/data/trees/zero-point.json"),
  "abyssal-slime": () => import("@/data/trees/abyssal-slime.json"),
  unremembered: () => import("@/data/trees/unremembered.json"),
  overlev: () => import("@/data/trees/overlev.json"),
  hnt: () => import("@/data/trees/hnt.json"),
  waterdrop: () => import("@/data/trees/waterdrop.json"),
}

const rad = Math.PI / 180
const at = (deg: number, r: number) => [Math.sin(deg * rad) * r, -Math.cos(deg * rad) * r] as const

/** Puts every branch in its own slice of the wheel, roots nearest the hub. */
function lay(tree: Tree) {
  const byId = new Map(tree.nodes.map((n) => [n.id, n]))
  const seen = new Map<string, number>()
  const depth = (n: Node): number => {
    const known = seen.get(n.id)
    if (known !== undefined) return known
    const parents = n.r.map((id) => byId.get(id)!).filter((p) => p.b === n.b)
    const d = parents.length ? 1 + Math.max(...parents.map(depth)) : 0
    seen.set(n.id, d)
    return d
  }
  tree.nodes.forEach(depth)
  const deepest = Math.max(...seen.values())
  const slice = 360 / tree.branches.length
  const r0 = 150
  const gap = (452 - r0) / Math.max(1, deepest)
  const spots = new Map<string, { a: number; r: number }>()
  tree.branches.forEach((_, b) => {
    const mine = tree.nodes.filter((n) => n.b === b)
    for (let d = 0; d <= deepest; d++) {
      const row = mine.filter((n) => seen.get(n.id) === d)
      const pull = (n: Node) => n.r.reduce((sum, id) => sum + (spots.get(id)?.a ?? b * slice), 0) / (n.r.length || 1)
      row.sort((x, y) => pull(x) - pull(y))
      const r = r0 + d * gap
      const need = (74 / r) * (180 / Math.PI)
      const spread = Math.min(need, (slice * 0.86) / Math.max(1, row.length))
      row.forEach((n, i) => spots.set(n.id, { a: b * slice + (i - (row.length - 1) / 2) * spread, r: r + (row.length > 2 && i % 2 ? 16 : 0) }))
    }
  })
  const nodes = tree.nodes.map((n) => {
    const s = spots.get(n.id)!
    const [x, y] = at(s.a, s.r)
    return { ...n, x: +x.toFixed(1), y: +y.toFixed(1), a: s.a }
  })
  const links = tree.nodes.flatMap((n) => {
    const to = spots.get(n.id)!
    const [x, y] = at(to.a, to.r)
    const from = n.r.length ? n.r.map((id) => ({ id, ...spots.get(id)! })) : [{ id: "", a: tree.branches.length > 1 ? n.b * slice : to.a, r: 74 }]
    return from.map((f) => {
      const [x0, y0] = at(f.a, f.r)
      const [cx, cy] = at((f.a + to.a) / 2 + 3, (f.r + to.r) / 2)
      return { key: `${f.id}>${n.id}`, from: f.id, to: n.id, b: n.b, d: `M${x0.toFixed(1)} ${y0.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}` }
    })
  })
  return { nodes, links, slice }
}

const open = (n: Node, picks: Picks, any?: boolean) => !n.r.length || (any ? n.r.some((id) => picks[id]) : n.r.every((id) => picks[id]))
/** Lets go of everything that no longer has what it needs. */
function settle(tree: Tree, picks: Picks) {
  let changed = true
  while (changed) {
    changed = false
    for (const n of tree.nodes)
      if (picks[n.id] && !open(n, picks, tree.any)) {
        delete picks[n.id]
        changed = true
      }
  }
  return picks
}

/**
 * The game's own skill tree as a wheel you turn. The branch at the top is in hand: its skills are
 * listed beside the wheel and can be learned there. Every name, cost and number is read from the game.
 */
export function SkillWheel({ game, title, name, line }: { game: string; title: string; name: string; line: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [tree, setTree] = useState<Tree | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el || !load[game]) return
    const see = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        see.disconnect()
        void load[game]().then((m) => setTree(m.default as Tree))
      },
      { rootMargin: "700px 0px" },
    )
    see.observe(el)
    return () => see.disconnect()
  }, [game])
  return (
    <section id="tree" className="section border-t border-[var(--line)]" aria-labelledby="tree-title">
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 id="tree-title" className="title-md">
          {name}
        </h2>
        <p className="max-w-[46ch] text-muted">{line}</p>
      </div>
      <div ref={box} className="wrap mt-10 min-h-[34rem] md:min-h-[40rem]">
        {tree ? <Wheel tree={tree} title={title} /> : null}
      </div>
    </section>
  )
}

function Wheel({ tree, title }: { tree: Tree; title: string }) {
  const { nodes, links, slice } = useMemo(() => lay(tree), [tree])
  const [turn, setTurn] = useState(0)
  const [picks, setPicks] = useState<Picks>(() => {
    const ids = new URLSearchParams(location.search).get("build")?.split(".") ?? []
    const from: Picks = {}
    for (const part of ids) {
      const [id, rank] = part.split("*")
      const n = tree.nodes.find((x) => x.id === id)
      if (n) from[id] = Math.min(n.m ?? 1, Math.max(1, Number(rank) || 1))
    }
    return settle(tree, from)
  })
  const [hot, setHot] = useState("")
  const [copied, setCopied] = useState(false)
  const wheel = useRef<HTMLDivElement>(null)
  const count = tree.branches.length
  const branch = ((turn % count) + count) % count
  const [branchName, color] = tree.branches[branch]
  const list = nodes.filter((n) => n.b === branch)
  const spent = tree.nodes.reduce((sum, n) => sum + (picks[n.id] ?? 0) * n.c, 0)
  const learned = Object.keys(picks).length

  /** The short way round to a branch. */
  const go = useCallback((b: number) => setTurn((t) => t + ((((b - t) % count) + count + count / 2) % count) - count / 2), [count])

  const press = (n: Node) => {
    setCopied(false)
    setPicks((old) => {
      const has = old[n.id] ?? 0
      const next = { ...old }
      if (!has && !open(n, old, tree.any)) return old
      if (has >= (n.m ?? 1)) delete next[n.id]
      else next[n.id] = has + 1
      return settle(tree, next)
    })
  }

  /* Turning by hand: the wheel follows the finger, then settles on the nearest branch. */
  const drag = useRef<{ from: number; base: number; now: number; moved: boolean } | null>(null)
  const angle = (e: PointerEvent) => {
    const r = wheel.current!.getBoundingClientRect()
    return Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) / rad
  }
  const down = (e: PointerEvent) => {
    if (e.button) return
    drag.current = { from: angle(e), base: -turn * slice, now: 0, moved: false }
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    let by = angle(e) - d.from - d.now
    by = ((by + 540) % 360) - 180
    d.now += by
    if (!d.moved) {
      if (Math.abs(d.now) < 2.5) return
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
      wheel.current!.dataset.held = ""
    }
    wheel.current!.style.setProperty("--turn", `${d.base + d.now}deg`)
  }
  const up = () => {
    const d = drag.current
    if (!d) return
    delete wheel.current!.dataset.held
    if (d.moved) {
      const to = Math.round(-(d.base + d.now) / slice)
      wheel.current!.style.setProperty("--turn", `${-to * slice}deg`)
      setTurn(to)
      window.setTimeout(() => (drag.current = null))
    } else drag.current = null
  }

  const share = async () => {
    const code = Object.entries(picks)
      .map(([id, rank]) => (rank > 1 ? `${id}*${rank}` : id))
      .join(".")
    const url = `${location.origin}${location.pathname}?build=${code}#tree`
    await navigator.clipboard?.writeText(url).then(
      () => setCopied(true),
      () => {},
    )
  }

  return (
    <div className="wheel-set" style={{ "--tone": color } as CSSProperties}>
      <div className="wheel-view" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div ref={wheel} className="wheel" style={{ "--turn": `${-turn * slice}deg` } as CSSProperties}>
          <svg viewBox="-500 -500 1000 1000" aria-hidden>
            {tree.branches.map(([, c], b) => {
              const [x0, y0] = at((b - 0.5) * slice, 496)
              const [x1, y1] = at((b + 0.5) * slice, 496)
              return <path key={b} d={`M0 0L${x0.toFixed(1)} ${y0.toFixed(1)}A496 496 0 ${slice > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`} className="wheel-slice" data-on={b === branch || undefined} style={{ "--c": c } as CSSProperties} onClick={() => !drag.current?.moved && go(b)} />
            })}
            {links.map((l) => (
              <path key={l.key} d={l.d} className="wheel-link" data-on={(picks[l.to] && (!l.from || picks[l.from])) || undefined} style={{ "--c": tree.branches[l.b][1] } as CSSProperties} />
            ))}
            {nodes.map((n) => (
              <g
                key={n.id}
                transform={`translate(${n.x} ${n.y})`}
                className="wheel-node"
                data-on={picks[n.id] ? "" : undefined}
                data-open={open(n, picks, tree.any) || undefined}
                data-hot={hot === n.id || undefined}
                style={{ "--c": tree.branches[n.b][1] } as CSSProperties}
                onPointerEnter={() => setHot(n.id)}
                onPointerLeave={() => setHot("")}
                onClick={() => {
                  if (drag.current?.moved) return
                  if (n.b !== branch) go(n.b)
                  else press(n)
                }}
              >
                <circle r="34" className="wheel-hit" />
                <path d={n.k ? "M0-27C8-17 25-5 25 8A25 25 0 0 1-25 8C-25-5-8-17 0-27Z" : "M0-20C6-12 17-3 17 6A17 17 0 0 1-17 6C-17-3-6-12 0-20Z"} transform={`rotate(${n.a})${n.s ? "scale(.7)" : ""}`} />
              </g>
            ))}
          </svg>
        </div>
        <div className="wheel-hub">
          <strong>{spent}</strong>
          <span>{(tree.unit ?? ["point", "points"])[spent === 1 ? 0 : 1]}</span>
        </div>
      </div>

      <div className="wheel-side">
        <div className="wheel-head">
          <button type="button" className="btn wheel-step" onClick={() => setTurn((t) => t - 1)} aria-label="Previous branch">
            ‹
          </button>
          <h3 aria-live="polite">
            {branchName}
            <small>
              {branch + 1} of {count}
            </small>
          </h3>
          <button type="button" className="btn wheel-step" onClick={() => setTurn((t) => t + 1)} aria-label="Next branch">
            ›
          </button>
        </div>
        <ul key={branch} className="wheel-list" data-lenis-prevent>
          {list.map((n, i) => {
            const rank = picks[n.id] ?? 0
            const ready = open(n, picks, tree.any)
            return (
              <li key={n.id} style={{ "--i": i } as CSSProperties}>
                <button type="button" className={cn("wheel-skill", rank > 0 && "is-on")} aria-pressed={rank > 0} aria-disabled={!ready && !rank} data-hot={hot === n.id || undefined} onPointerEnter={() => setHot(n.id)} onPointerLeave={() => setHot("")} onClick={() => press(n)}>
                  <span className="wheel-cost" aria-label={tree.unit ? undefined : `Costs ${n.c}`}>
                    {tree.unit ? null : n.c || null}
                  </span>
                  <span>
                    <strong>
                      {n.n}
                      {n.m ? (
                        <em>
                          {rank}/{n.m}
                        </em>
                      ) : null}
                    </strong>
                    <span className="wheel-text">{n.d}</span>
                    {!ready && !rank ? <span className="wheel-need">After {n.r.filter((id) => !picks[id]).map((id) => tree.nodes.find((x) => x.id === id)!.n).join(tree.any ? " or " : " and ")}</span> : null}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="wheel-foot">
          <p aria-live="polite">
            {learned ? `${learned} of ${tree.nodes.length} skills` : `Tap a skill to start a ${title} build.`}
          </p>
          {learned ? (
            <>
              <button type="button" className="btn min-h-10 py-2" onClick={share}>
                {copied ? "Link copied" : "Copy build link"}
              </button>
              <button type="button" className="btn min-h-10 py-2" onClick={() => setPicks({})}>
                Start over
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
