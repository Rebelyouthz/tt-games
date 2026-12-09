import { Film, LoopVideo } from "@/components/media"
import type { Pitch } from "@/data/pitch"
import Image from "next/image"

/** Spec bar under the hero: what it is and where it stands, as a store page leads with. */
export function Glance({ pitch }: { pitch: Pitch }) {
  return (
    <dl className="wrap grid grid-cols-2 gap-px border-y border-[var(--line)] bg-[var(--line)] sm:grid-cols-3 lg:grid-cols-5">
      {pitch.glance.map((g) => (
        <div key={g.label} className="bg-[var(--bg)] px-4 py-5 lg:px-6">
          <dt className="kicker text-[0.68rem] text-dim">{g.label}</dt>
          <dd className="mt-1.5">{g.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Feature beats: real footage beside each claim, alternating sides. */
export function Features({ pitch, accent, title }: { pitch: Pitch; accent: string; title: string }) {
  return (
    <section id="features" className="section" aria-labelledby="features-title">
      <div className="wrap">
        <p className="kicker" style={{ color: accent }}>
          Why play {title}
        </p>
        <h2 id="features-title" className="title-md prose-measure mt-5 max-w-[24ch]">
          {pitch.hook}
        </h2>
        {pitch.trailer ? (
          <div id="trailer" className="reveal-clip mt-14 scroll-mt-[calc(var(--header-h)+2rem)]">
            <Film base={pitch.trailer} title={`${title}, trailer`} meta={pitch.trailerLength ? `Silent · ${pitch.trailerLength}` : "Silent"} />
          </div>
        ) : null}
        <ol className="mt-16 grid gap-20 md:mt-24 md:gap-28">
          {pitch.features.map((f, i) => (
            <li key={f.title} className="reveal-up grid items-center gap-8 md:grid-cols-[1.35fr_1fr] md:gap-14">
              <div className={i % 2 ? "md:order-2" : ""}>
                <div className="frame relative aspect-video overflow-hidden bg-[var(--bg-sunk)]">
                  {f.media.kind === "loop" ? (
                    <LoopVideo base={f.media.src} label={`${title}: ${f.title}`} />
                  ) : (
                    <Image src={f.media.src} alt={f.media.alt} fill sizes="(min-width: 768px) 55vw, 100vw" className="object-cover" />
                  )}
                </div>
              </div>
              <div>
                <span aria-hidden className="block font-[family-name:var(--font-display)] text-7xl leading-none font-semibold text-transparent italic [-webkit-text-stroke:1px_var(--accent)] md:text-8xl" style={{ ["--accent" as string]: accent }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="title-sm mt-4">{f.title}</h3>
                <p className="lede mt-4 text-muted">{f.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** How a player grows, as a run of steps joined by a molten line. */
export function Grow({ pitch, accent }: { pitch: Pitch; accent: string }) {
  return (
    <section className="section border-t border-[var(--line)]" aria-labelledby="grow-title">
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
