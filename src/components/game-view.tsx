import { HiddenGem } from "@/components/gem"
import { MoltenText } from "@/components/fx"
import { ModBench } from "@/components/bench"
import { GameActions, HeroActions, StickyCta, VisitTracker } from "@/components/game-actions"
import { LoopVideo } from "@/components/media"
import { Menus } from "@/components/menus"
import { Glance, Grow } from "@/components/pitch"
import { Plot } from "@/components/plot"
import { Rail } from "@/components/rail"
import { TrailerStage } from "@/components/trailer-stage"
import { Ribbon } from "@/components/ribbon"
import { SkillWheel } from "@/components/wheel"
import { entries, getEntry, plans, type Entry } from "@/data/catalog"
import { benches } from "@/data/bench"
import { depths } from "@/data/depth"
import { gameOrder } from "@/data/games"
import { getPitch } from "@/data/pitch"
import { prettyDate } from "@/lib/dates"
import { facts } from "@/lib/share"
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
  const depth = depths[id]
  const nextId = gameOrder[(gameOrder.indexOf(id) + 1) % gameOrder.length]
  const next = getEntry(nextId) ?? entries[0]
  const stops = [
    pitch && { anchor: "trailer", label: "Trailer" },
    { anchor: "about", label: "The game" },
    depth && { anchor: "story-part", label: "Story" },
    depth && { anchor: "tree", label: "Skill tree" },
    benches[id] && { anchor: "mods", label: "Mods" },
    depth && { anchor: "menus", label: "Menus" },
    pitch && { anchor: "grow", label: "Progression" },
    { anchor: "roadmap", label: "Roadmap" },
  ].filter((x) => !!x)
  return (
    <article style={{ ["--accent" as string]: entry.accent }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={facts("VideoGame", `/games/${id}`, id, entry.title, entry.tagline, { genre: entry.kicker })} />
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
            <Link href={`/inbox?about=${id}#write`} className="inline-block text-muted underline underline-offset-4 hover:text-paper">
              Ask the studio about {entry.title}
            </Link>
          </div>
          <div className="self-start">
          <dl className="grid content-start gap-px border border-[var(--line)] bg-[var(--line)]">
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
          </dl>
          {id === "hnt" ? (
            <div className="flex justify-end">
              <HiddenGem game={id} />
            </div>
          ) : null}
          </div>
        </div>
      </section>

      {depth ? <Plot id={id} lead={depth.lead} beats={depth.beats} gem={id === "unremembered"} /> : null}

      {extra}

      {depth ? <SkillWheel game={id} title={entry.title} name={depth.tree.name} line={depth.tree.line} /> : null}
      {benches[id] ? <ModBench game={id} accent={entry.accent} /> : null}
      {depth ? <Menus title={entry.title} shots={depth.menus} accent={entry.accent} /> : null}

      {pitch ? <Grow pitch={pitch} accent={entry.accent} /> : null}

      {/* Roadmap */}
      <section id="roadmap" className="section border-t border-[var(--line)]" aria-labelledby="roadmap-title">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="roadmap-title" className="title-md">
            Done, and <span className="italic-serif" style={{ color: entry.accent }}>next</span>
          </h2>
          {id === "zero-point" ? <HiddenGem game={id} className="mr-auto" /> : null}
          {plan ? <p className="max-w-[46ch] text-muted">{plan.caption}</p> : null}
        </div>
        <Ribbon ids={[id]} label={`Roadmap, ${entry.title}`} />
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
