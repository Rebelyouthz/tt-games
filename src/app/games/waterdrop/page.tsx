import { asset } from "@/lib/asset"
import { MoltenText } from "@/components/fx"
import { CommitChart } from "@/components/commit-chart"
import { GameActions, HeroActions, StickyCta, VisitTracker } from "@/components/game-actions"
import { EraNav } from "@/components/era-nav"
import { Gallery } from "@/components/gallery"
import { Film, LoopVideo, YouTube } from "@/components/media"
import { PlanSteps } from "@/components/plan-steps"
import { Shorts } from "@/components/shorts"
import { getEntry, lineage, plans } from "@/data/catalog"
import { getPitch } from "@/data/pitch"
import { channel, eras, phoneAlpha, stats, youtube, type Era } from "@/data/waterdrop"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

export const metadata: Metadata = {
  title: "Waterdrop Survivor",
  description:
    "Every Waterdrop Survivor build, first to last: the February 2026 phone alpha, Sandbox 2.0, the canvas and PixiJS games, the native V4 blueprint and Remnant. With the YouTube videos from the very first week.",
  openGraph: { images: ["/media/waterdrop/poster.webp"] },
}

const commits = [
  { repo: "WaterDropSurvivor-Webbsite", commits: 27, span: "Feb → Mar 2026" },
  { repo: "RasmusVersion", commits: 424, span: "Apr → Jun 2026" },
  { repo: "Emegent-waterdrop-2d", commits: 75, span: "Jun 2026" },
  { repo: "wd2d2New", commits: 59, span: "Jun → Jul 2026" },
  { repo: "wd2d2Pixi", commits: 83, span: "Jun → Aug 2026" },
  { repo: "waterdroppixi-2026-10-02", commits: 139, span: "Aug → Oct 2026" },
]

const forms = ["Pure Drop", "Emberkin", "Voidwalker", "Runebearer", "Eye-bound", "Spectre"]

function media(era: Era): ReactNode {
  switch (era.id) {
    case "alpha":
      return (
        <div className="space-y-14">
          <div>
            <p className="kicker mb-5 text-water">On the phone · February 2026</p>
            <div className="bleed">
              <Gallery
                label="February 2026 phone alpha"
                items={phoneAlpha.map((s) => ({ src: s.src, alt: s.alt, caption: s.alt }))}
                className="strip pb-6"
                itemClassName="phone !p-[7px] [&_figcaption]:hidden [&>p]:hidden"
                aspect="aspect-[1179/2556] !rounded-[28px] overflow-hidden"
                sizes="280px"
              />
            </div>
          </div>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
            <div>
              <p className="kicker mb-5 text-water">The first videos · {channel.handle}</p>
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
            <figure className="space-y-3">
              <p className="kicker text-water">The mascot</p>
              <div className="frame aspect-[464/688]">
                <video className="absolute inset-0 h-full w-full object-cover" controls preload="none" playsInline poster={asset("/media/waterdrop/mascot-teaser.webp")} aria-label="Generated mascot teaser, February 2026">
                  <source src={asset("/media/waterdrop/mascot-teaser.mp4")} type="video/mp4" />
                </video>
              </div>
              <figcaption className="text-sm text-muted">The generated teaser from the first site: bandana, cigar, revolver, attitude. Sound on.</figcaption>
            </figure>
          </div>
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
    case "v4": {
      const plan = plans.find((p) => p.gameId === "v4")
      return plan ? (
        <div className="panel p-6 md:p-8">
          <p className="kicker">Thirteen phases</p>
          <PlanSteps plan={plan} accent="var(--water)" />
        </div>
      ) : null
    }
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
        <div className="space-y-6">
          <figure className="frame aspect-[1440/900]">
            <Image src="/media/waterdrop-forms.jpg" alt="Choose your form: six forms on a dark station menu, A.I.D.A. awakens" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
          </figure>
          <ul className="flex flex-wrap gap-2">
            {forms.map((f) => (
              <li key={f} className="chip">
                {f}
              </li>
            ))}
          </ul>
        </div>
      )
    case "remnant":
      return (
        <div className="space-y-6">
          <div className="frame aspect-video">
            <LoopVideo base="/media/loops/remnant" label="Remnant gameplay: waves in the rain" />
          </div>
          <Gallery
            label="Remnant stills"
            items={[
              { src: "/media/remnant-title.jpg", alt: "Remnant title: the lake remembers what you were" },
              { src: "/media/remnant-fight.jpg", alt: "Remnant: a wave fight at night" },
              { src: "/media/remnant-camp.jpg", alt: "Remnant: the camp and the resource-run gate" },
            ]}
            className="grid grid-cols-3 gap-3"
            sizes="(min-width: 1024px) 20vw, 33vw"
          />
        </div>
      )
    default:
      return null
  }
}

const corePitch = getPitch("core")

export default function Page() {
  const editionIds = ["core", "remnant", "v4", "sandbox"]
  return (
    <div className="[--accent:var(--water)]">
      <VisitTracker ids={editionIds} />
      <div className="progress" aria-hidden />

      {/* Hero */}
      <header data-hero className="relative isolate overflow-hidden pt-[calc(var(--header-h)+3rem)] pb-16">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_75%_35%,oklch(0.66_0.13_232/.2),transparent_70%),radial-gradient(50%_50%_at_10%_90%,oklch(0.52_0.18_27/.12),transparent_70%)]" />
        <div className="wrap grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="kicker text-water">III · The series · Feb → Nov 2026</p>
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
            <HeroActions id="core" play={corePitch?.play} more={{ href: "#trailer", label: "Watch the trailer" }} />
            <dl className="mt-10 grid max-w-xl grid-cols-4 gap-4 border-y border-[var(--line)] py-6">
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

      {/* Trailer and highlight of the playable build */}
      {corePitch?.trailer ? (
        <section id="trailer" className="wrap scroll-mt-[calc(var(--header-h)+2rem)] pb-16" aria-label="Trailer">
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_auto]">
            <div className="reveal-clip">
              <Film base={corePitch.trailer} title="Waterdrop Survivor, trailer" meta={corePitch.trailerLength ? `Silent · ${corePitch.trailerLength}` : "Silent"} />
            </div>
            <Shorts games={["core"]} link={false} className="lg:w-[17rem]" />
          </div>
        </section>
      ) : null}

      <EraNav items={eras.map((e) => ({ anchor: e.anchor, label: e.title.split(":")[0], span: e.span }))} />

      {/* Eras */}
      <div className="relative">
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
                    <div>
                      <dt className="kicker text-[0.66rem] text-dim">Repositories</dt>
                      <dd className="mt-1">
                        <ul className="space-y-1">
                          {era.repos.map((r) => (
                            <li key={r.name} className="text-muted">
                              {r.url ? (
                                <a href={r.url} target="_blank" rel="noreferrer" className="mono text-paper underline decoration-[var(--line-strong)] hover:decoration-[var(--water)]">
                                  {r.name}
                                </a>
                              ) : (
                                <span className="mono text-paper">{r.name}</span>
                              )}
                              {r.commits ? <span> · {r.commits} commits</span> : null}
                              {r.note ? <span className="block text-xs text-dim">{r.note}</span> : null}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  </dl>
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
              <Link className="btn" href="/roadmap?game=v4">
                V4 roadmap <span className="arrow" aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
      <StickyCta id="core" play={corePitch?.play} />
    </div>
  )
}
