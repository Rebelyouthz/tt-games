import { HiddenGem } from "@/components/gem"
import { MoltenText } from "@/components/fx"
import { GameActions, HeroActions, RoadmapRows, StickyCta, VisitTracker } from "@/components/game-actions"
import { LoopVideo } from "@/components/media"
import { Glance, Grow } from "@/components/pitch"
import { Rail } from "@/components/rail"
import { TrailerStage } from "@/components/trailer-stage"
import { PlanSteps } from "@/components/plan-steps"
import { entries, getEntry, plans, type Entry } from "@/data/catalog"
import { gameOrder } from "@/data/games"
import { getPitch } from "@/data/pitch"
import { prettyDate } from "@/lib/dates"
import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

export function entryPath(entry: Entry) {
  return entry.series ? `/games/waterdrop#${entry.id}` : `/games/${entry.id}`
}

/** Cinematic game page: full-bleed loop, the trailer with its chapters, story, progression, roadmap. */
export function GameView({ id, extra }: { id: string; extra?: ReactNode }) {
  const entry = getEntry(id)
  if (!entry) return null
  const plan = plans.find((p) => p.gameId === id)
  const pitch = getPitch(id)
  const nextId = gameOrder[(gameOrder.indexOf(id) + 1) % gameOrder.length]
  const next = getEntry(nextId) ?? entries[0]
  const stops = [
    pitch && { anchor: "trailer", label: "Trailer" },
    { anchor: "about", label: "The game" },
    entry.story?.length ? { anchor: "story-part", label: "Story" } : null,
    pitch && { anchor: "grow", label: "Progression" },
    { anchor: "roadmap", label: "Roadmap" },
  ].filter((x) => !!x)
  return (
    <article style={{ ["--accent" as string]: entry.accent }}>
      <VisitTracker ids={[id]} />

      {/* Hero */}
      <header data-hero className="relative isolate flex min-h-[100svh] items-end overflow-hidden">
          <div className="absolute inset-0 -z-10">
            {entry.loop ? (
              <LoopVideo base={entry.loop} eager label={`${entry.title} gameplay`} />
            ) : entry.still ? (
              <Image src={entry.still} alt="" fill priority sizes="100vw" className="object-cover" />
            ) : null}
          </div>
        <div className="scrim-left absolute inset-0 -z-10" />
        <div className="wrap pt-[calc(var(--header-h)+2rem)] pb-14 md:pb-20">
          <p className="kicker reveal" style={{ color: entry.accent }}>
            {entry.chapter ? `Chapter ${entry.chapter} · ` : ""}
            {entry.kicker}
          </p>
          <h1 className="title-xl reveal mt-5 max-w-[12ch]">
            <MoltenText text={entry.title} />
          </h1>
          <p className="italic-serif reveal mt-6 max-w-[30ch] text-[length:var(--step-2)] leading-tight text-paper/90">{entry.tagline}</p>
          <ul className="mt-8 flex flex-wrap gap-2">
            <li className={`chip bg-black/60 status-${entry.status}`}>
              <span className="dot" />
              {entry.statusLabel}
            </li>
            <li className="chip bg-black/60">{entry.genre}</li>
            <li className="chip bg-black/60">{entry.engine}</li>
            <li className="chip bg-black/60">Updated {prettyDate(entry.updated)}</li>
          </ul>
          <HeroActions id={id} play={pitch?.alpha} more={pitch?.trailer ? { href: "#trailer", label: "Watch the trailer" } : undefined} />
        </div>
      </header>

      <Rail items={stops} label={`${entry.title}, sections`} accent={entry.accent} />
      {pitch ? <TrailerStage pitch={pitch} accent={entry.accent} title={entry.title} /> : null}
      {pitch ? <Glance pitch={pitch} /> : null}

      {/* Summary + facts */}
      <section id="about" className="section" aria-label="The game">
        <div className="wrap grid gap-14 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-8">
            <p className="text-[length:var(--step-2)] leading-snug font-[family-name:var(--font-display)] font-light text-paper">{entry.summary}</p>
            <p className="border-l-2 pl-5 text-lg" style={{ borderColor: entry.accent }}>
              {entry.standout}
            </p>
            <GameActions id={id} />
          </div>
          <dl className="grid content-start gap-px self-start border border-[var(--line)] bg-[var(--line)]">
            {entry.facts.map((fact) => (
              <div key={fact.label} className="grid grid-cols-[7rem_1fr] gap-4 bg-[var(--bg)] px-5 py-4 sm:grid-cols-[9rem_1fr]">
                <dt className="kicker text-[0.7rem] text-dim">{fact.label}</dt>
                <dd className="text-sm">{fact.value}</dd>
              </div>
            ))}
            <div className="grid grid-cols-[7rem_1fr] gap-4 bg-[var(--bg)] px-5 py-4 sm:grid-cols-[9rem_1fr]">
              <dt className="kicker text-[0.7rem] text-dim">Language</dt>
              <dd className="text-sm">{entry.language}</dd>
            </div>
            {id === "hnt" ? (
              <div className="flex justify-end bg-[var(--bg)]">
                <HiddenGem game={id} />
              </div>
            ) : null}
          </dl>
        </div>
      </section>

      {/* Story */}
      {entry.story?.length ? (
        <section id="story-part" className="section border-t border-[var(--line)]" aria-labelledby="story">
          <div className="wrap grid gap-12 lg:grid-cols-[1fr_2fr]">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
              <p className="kicker">The story</p>
              <h2 id="story" className="title-md mt-5">
                What <span className="italic-serif" style={{ color: entry.accent }}>happens</span>
              </h2>
              {id === "unremembered" ? <HiddenGem game={id} className="mt-6 ml-24" /> : null}
            </div>
            <ol className="space-y-12">
              {entry.story.map((paragraph, i) => (
                <li key={paragraph.slice(0, 24)} className="reveal-up grid grid-cols-[3.5rem_1fr] gap-4 md:grid-cols-[5rem_1fr]">
                  <span className="display text-5xl leading-none font-light text-transparent italic [-webkit-text-stroke:1px_var(--accent)] md:text-6xl" aria-hidden>
                    {i + 1}
                  </span>
                  <p className="prose-measure text-lg leading-relaxed text-paper/90">{paragraph}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {extra}

      {pitch ? <Grow pitch={pitch} accent={entry.accent} /> : null}

      {/* Roadmap */}
      <section id="roadmap" className="section border-t border-[var(--line)]" aria-labelledby="roadmap-title">
        <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="kicker">Roadmap</p>
            <h2 id="roadmap-title" className="title-md mt-5">
              Done, and <span className="italic-serif" style={{ color: entry.accent }}>next</span>
            </h2>
            {plan ? <p className="mt-6 text-muted">{plan.caption}</p> : null}
            {plan ? <PlanSteps plan={plan} accent={entry.accent} /> : null}
            {id === "zero-point" ? <HiddenGem game={id} className="mt-8 ml-40" /> : null}
          </div>
          <RoadmapRows gameIds={[id]} accent={entry.accent} />
        </div>
      </section>

      {id === "abyssal-slime" || id === "overlev" ? (
        <div className="wrap flex justify-end pb-6">
          <HiddenGem game={id} />
        </div>
      ) : null}

      {/* Next */}
      <Link href={next.series ? "/games/waterdrop" : `/games/${next.id}`} className="group relative isolate block overflow-hidden border-t border-[var(--line)]">
        <div className="absolute inset-0 -z-10 opacity-40 transition-opacity duration-700 group-hover:opacity-70">
          {next.loop ? <LoopVideo base={next.loop} /> : next.still ? <Image src={next.still} alt="" fill sizes="100vw" className="object-cover" /> : null}
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg)] via-[var(--bg)]/70 to-transparent" />
        </div>
        <div className="wrap flex flex-wrap items-end justify-between gap-6 py-20 md:py-28">
          <div>
            <p className="kicker">Next world</p>
            <p className="display title-lg mt-4 transition-transform duration-700 group-hover:translate-x-3">{next.title}</p>
          </div>
          <span className="btn">
            Enter <span className="arrow" aria-hidden>→</span>
          </span>
        </div>
      </Link>
      <StickyCta id={id} play={pitch?.alpha} />
    </article>
  )
}
