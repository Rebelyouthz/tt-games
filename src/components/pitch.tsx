import type { Pitch } from "@/data/pitch"

/** Spec bar under the hero: what it is and where it stands, as a store page leads with. */
export function Glance({ pitch }: { pitch: Pitch }) {
  return (
    <dl className="wrap grid grid-cols-2 gap-px border-y border-[var(--line)] sm:grid-cols-3 lg:grid-cols-5">
      {pitch.glance.map((g) => (
        <div key={g.label} className="px-4 shadow-[0_0_0_1px_var(--line)] py-5 lg:px-6">
          <dt className="kicker text-[0.68rem] text-dim">{g.label}</dt>
          <dd className="mt-1.5">{g.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** How a player grows, as a run of steps joined by a molten line. */
export function Grow({ pitch, accent }: { pitch: Pitch; accent: string }) {
  return (
    <section id="grow" className="section border-t border-[var(--line)]" aria-labelledby="grow-title">
      <div className="wrap">
        <p className="kicker" style={{ color: accent }}>
          Progression
        </p>
        <h2 id="grow-title" className="title-md mt-5">
          How you <span className="italic-serif" style={{ color: accent }}>grow</span>
        </h2>
        <ol className="grow mt-14 grid gap-10 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
          {pitch.grow.map((g, i) => (
            <li key={g.title} className="relative pt-10">
              <span aria-hidden className="grow-gem" style={{ ["--accent" as string]: accent }} />
              <span className="mono text-xs text-dim">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display mt-2 text-2xl">{g.title}</h3>
              <p className="mt-2 text-muted">{g.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
