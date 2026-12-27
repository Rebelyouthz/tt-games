import { MoltenText } from "@/components/fx"
import { CommitChart } from "@/components/commit-chart"
import { HiddenGem } from "@/components/gem"
import { GameActions, HeroActions, StickyCta, VisitTracker } from "@/components/game-actions"
import { Menus } from "@/components/menus"
import { Plot } from "@/components/plot"
import { Rail } from "@/components/rail"
import { LoopVideo, YouTube } from "@/components/media"
import { Ribbon } from "@/components/ribbon"
import { TrailerStage } from "@/components/trailer-stage"
import { SkillWheel } from "@/components/wheel"
import { getEntry, lineage } from "@/data/catalog"
import { depths } from "@/data/depth"
import { seriesIds } from "@/data/games"
import { getPitch } from "@/data/pitch"
import { channel, eras, stats, youtube, type Era } from "@/data/waterdrop"
import { facts, share } from "@/lib/share"
import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

export const metadata = share("/games/waterdrop", "waterdrop", "Waterdrop Survivor", "Every Waterdrop Survivor build, first to last: the February 2026 phone alpha, Sandbox 2.0, the canvas and PixiJS games, the native V4 blueprint and Remnant. With the YouTube videos from the very first week.")

const commits = [
  { repo: "The phone alpha", commits: 27, span: "Feb → Mar 2026" },
  { repo: "Sandbox 2.0", commits: 424, span: "Apr → Jun 2026" },
  { repo: "The 2D turn", commits: 75, span: "Jun 2026" },
  { repo: "wd2d2", commits: 59, span: "Jun → Jul 2026" },
  { repo: "Pixi", commits: 83, span: "Jun → Aug 2026" },
  { repo: "Choose your form", commits: 139, span: "Aug → Oct 2026" },
]

const forms = ["Pure Drop", "Emberkin", "Voidwalker", "Runebearer", "Eye-bound", "Spectre"]

function media(era: Era): ReactNode {
  switch (era.id) {
    case "alpha":
      return (
        <div>
          <p className="mb-6 text-muted">The first videos, from the week it began. {channel.handle} on YouTube.</p>
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {youtube
              .filter((v) => v.date < "2026-04-01")
              .map((v) => (
                <li key={v.id}>
                  <YouTube id={v.id} title={v.title} date={v.date} />
                </li>
              ))}
          </ul>
        </div>
      )
    case "sandbox":
      return (
        <div className="grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-3">
          {[
            ["0.810", "alpha, by its own notes"],
            ["424", "commits in eleven weeks"],
            ["3D", "camp, crash site, obelisk"],
          ].map(([big, small]) => (
            <div key={big} className="bg-[var(--bg)] p-8">
              <p className="display text-6xl text-water">{big}</p>
              <p className="mt-3 text-sm text-muted">{small}</p>
            </div>
          ))}
        </div>
      )
    case "v4":
      return (
        <a className="btn" href="#roadmap">
          Its thirteen phases <span aria-hidden>↓</span>
        </a>
      )
    case "pixi": {
      const v = youtube.find((y) => y.id === "dUWKusSwXik")!
      return (
        <div className="max-w-2xl">
          <YouTube id={v.id} title={v.title} date={v.date} />
        </div>
      )
    }
    case "core":
      return (
        <ul className="flex flex-wrap gap-2">
          {forms.map((f) => (
            <li key={f} className="chip">
              {f}
            </li>
          ))}
        </ul>
      )
    case "remnant":
      return (
        <div className="frame aspect-video">
          <LoopVideo base="/media/loops/remnant" label="Remnant gameplay: waves in the rain" />
        </div>
      )
    default:
      return null
  }
}

const corePitch = getPitch("core")
const depth = depths.waterdrop

export default function Page() {
  const editionIds = ["core", "remnant", "v4", "sandbox"]
  return (
    <div className="[--accent:var(--water)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={facts("VideoGame", "/games/waterdrop", "waterdrop", "Waterdrop Survivor", String(metadata.description))} />
      <VisitTracker ids={editionIds} />

      {/* Hero */}
      <header data-hero className="relative isolate overflow-hidden pt-[calc(var(--header-h)+3rem)] pb-16">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_75%_35%,oklch(0.66_0.13_232/.2),transparent_70%),radial-gradient(50%_50%_at_10%_90%,oklch(0.52_0.18_27/.12),transparent_70%)]" />
        <div className="wrap grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="kicker text-water">IV · The series · Feb → Nov 2026</p>
            <h1 className="title-xl mt-6">
              <MoltenText text="Waterdrop" />
              <br />
              <span className="italic-serif text-water">
                <MoltenText text="Survivor" />
              </span>
            </h1>
            <p className="lede mt-8 text-muted">
              One drop of water, trying to get home. Built in a phone browser in February, rebuilt in 3D, flattened to canvas, moved to PixiJS, blueprinted for Godot and reborn as Remnant. This page is the whole experiment, first build to last, with the videos from the very first week.
            </p>
            <HeroActions id="core" play={corePitch?.alpha} more={{ href: "#trailer", label: "Watch the trailer" }} />
            <dl className="mt-10 grid max-w-xl grid-cols-2 gap-x-4 gap-y-6 border-y sm:grid-cols-4 border-[var(--line)] py-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="kicker text-[0.68rem] text-dim">{s.label}</dt>
                  <dd className="display mt-1 text-4xl">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative mx-auto w-[min(440px,86vw)]">
            <div className="frame aspect-[1179/1748] rotate-[1.5deg] shadow-[0_50px_140px_oklch(0_0_0/.65)]">
              <Image src="/media/waterdrop/poster.webp" alt="The Waterdrop Survivor mascot: a blue drop in a bandana with a cigar and a revolver, on Mayan stones" fill priority sizes="440px" className="object-cover" />
            </div>
            <p className="kicker mt-6 text-dim">Loading screen, v0.0x · Feb 2026</p>
          </div>
        </div>
      </header>

      {corePitch ? <TrailerStage pitch={corePitch} accent="var(--water)" title="Waterdrop Survivor" /> : null}

      <Rail
        items={[
          { anchor: "story-part", label: "Story" },
          { anchor: "tree", label: "Skill tree" },
          { anchor: "menus", label: "Menus" },
          { anchor: "builds", label: "Every build" },
          { anchor: "roadmap", label: "Roadmap" },
        ]}
        label="Waterdrop Survivor"
        accent="var(--water)"
      />

      <Plot id="waterdrop" lead={depth.lead} beats={depth.beats} />
      <SkillWheel game="waterdrop" title="Waterdrop Survivor" name={depth.tree.name} line={depth.tree.line} />
      <Menus title="Waterdrop Survivor" shots={depth.menus} accent="var(--water)" />

      {/* Every build, first to last */}
      <div id="builds" className="relative scroll-mt-[calc(var(--header-h)+4rem)] border-t border-[var(--line)]">
        <nav aria-label="Every build" className="section wrap pb-0">
          <h2 className="title-lg">
            Every build, <span className="italic-serif text-water">first to last</span>
          </h2>
          <ol className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {eras.map((e, i) => (
              <li key={e.id}>
                <a href={`#${e.anchor}`} className="flex items-baseline gap-4 border-t border-[var(--line)] py-3 transition-colors hover:text-water">
                  <span className="mono w-5 text-sm text-water">{i + 1}</span>
                  <span className="flex-1">{e.title.split(":")[0]}</span>
                  <span className="text-sm text-dim">{e.span}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {eras.map((era, i) => {
          const edition = era.edition ? getEntry(era.edition) : null
          return (
            <section key={era.id} id={era.anchor} aria-labelledby={`${era.anchor}-title`} className="section scroll-mt-[calc(var(--header-h)+4rem)] border-b border-[var(--line)]">
              <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
                <aside className="lg:sticky lg:top-[calc(var(--header-h)+6rem)] lg:self-start">
                  <p className="mono text-sm text-water">{String(i + 1).padStart(2, "0")} / {String(eras.length).padStart(2, "0")}</p>
                  <p className="display mt-4 text-3xl text-paper/90">{era.span}</p>
                  <dl className="mt-6 space-y-3 text-sm">
                    <div>
                      <dt className="kicker text-[0.66rem] text-dim">Stack</dt>
                      <dd className="mt-1">{era.engine}</dd>
                    </div>
                    {era.version ? (
                      <div>
                        <dt className="kicker text-[0.66rem] text-dim">Version</dt>
                        <dd className="mono mt-1">{era.version}</dd>
                      </div>
                    ) : null}
                  </dl>
                  {i === 1 ? <HiddenGem game="waterdrop" className="mt-6" /> : null}
                </aside>
                <div className="min-w-0 space-y-10">
                  <div className="space-y-6">
                    <h2 id={`${era.anchor}-title`} className="title-md">
                      {era.title}
                    </h2>
                    {era.highlight ? <p className="italic-serif text-2xl leading-snug text-water">{era.highlight}</p> : null}
                    {era.body.map((p) => (
                      <p key={p.slice(0, 24)} className="prose-measure text-lg leading-relaxed text-paper/90">
                        {p}
                      </p>
                    ))}
                  </div>
                  {media(era)}
                  {edition ? (
                    <div className="border-t border-[var(--line)] pt-6">
                      <p className="kicker mb-4 text-dim">{edition.title} · {edition.statusLabel}</p>
                      <GameActions id={edition.id} />
                    </div>
                  ) : null}
                </div>
              </div>
            </section>
          )
        })}
      </div>

      {/* Roadmap */}
      <section id="roadmap" className="section border-b border-[var(--line)]" aria-labelledby="roadmap-title">
        <h2 id="roadmap-title" className="title-md wrap">
          Done, and <span className="italic-serif text-water">next</span>
        </h2>
        <Ribbon ids={seriesIds} label="Roadmap, Waterdrop Survivor" />
      </section>

      {/* Numbers + lineage */}
      <section className="section" aria-labelledby="numbers">
        <div className="wrap grid gap-16 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="numbers" className="title-md mb-10">
              The work, <span className="italic-serif text-water">counted</span>
            </h2>
            <CommitChart rows={commits} />
          </div>
          <div>
            <h2 className="title-sm mb-8">Passes, not editions</h2>
            <ul className="space-y-4">
              {lineage.map((line) => (
                <li key={line} className="border-l border-[var(--line-strong)] pl-4 text-muted">
                  {line}
                </li>
              ))}
            </ul>
            <div className="mt-12 flex flex-wrap gap-3">
              <a className="btn" href={channel.url} target="_blank" rel="noreferrer">
                YouTube {channel.handle} ↗
              </a>
              <Link className="btn" href="/inbox?about=waterdrop#write">
                Ask the studio about it
              </Link>
            </div>
          </div>
        </div>
      </section>
      <StickyCta id="core" play={corePitch?.alpha} />
    </div>
  )
}
