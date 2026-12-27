import "@/components/apps/apps.css"
import { AppMark } from "@/components/apps/mark"
import { Deck } from "@/components/deck"
import { Rack } from "@/components/rack"
import { TuffieArt } from "@/components/tuffie"
import { apps } from "@/data/apps"
import { getEntry, roadmapSeed } from "@/data/catalog"
import { rack } from "@/data/films"
import { eras, stats } from "@/data/waterdrop"
import { prettyDate } from "@/lib/dates"
import { facts, share } from "@/lib/share"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

const about = share("/", "home", "TT Games", "Zero Point: Recalled, Abyssal Slime, Unremembered, Waterdrop Survivor, HnT and Överlev. Trailers, skill trees, roadmaps, apps, and a Tuffie of your own.")
export const metadata: Metadata = { ...about, title: { absolute: "TT Games · TimmieTooth Games" } }

export default function Page() {
  const latest = roadmapSeed.filter((row) => row.date).slice(0, 3)
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={facts("WebSite", "/", "home", "TT Games", String(about.description))} />
      <Deck />

      {/* ───── Trailers ───── */}
      <section id="reel" className="section" aria-labelledby="reel-title">
        <div className="wrap max-w-[78rem]">
          <h2 id="reel-title" className="title-md mb-6">
            Pull a <span className="italic-serif text-gold">trailer</span>
          </h2>
          <Rack films={rack} />
        </div>
      </section>

      {/* ───── The den and the wall ───── */}
      <section className="section pt-0" aria-label="Your Tuffie and the wall">
        <div className="doors">
          <Link href="/tuffie" className="door-way" style={{ ["--tone" as string]: "oklch(0.24 0.06 40)" }}>
            <TuffieArt stage="molten" wear={{ head: "tophat", neck: "scarf" }} />
            <span>
              <span className="display title-md">Raise a Tuffie</span>
              <span className="max-w-[34ch] text-muted">Feed it, dress it, and send it out into one of the games. It comes home with a postcard and something in its pocket.</span>
            </span>
          </Link>
          <Link href="/wall" className="door-way" style={{ ["--tone" as string]: "oklch(0.2 0.015 65)" }}>
            <span className="door-notes" aria-hidden>
              {["#7fd4ff", "#ffc46b", "#7dffb0"].map((c, i) => (
                <i key={c} style={{ ["--c" as string]: c, ["--r" as string]: `${[-5, 3, -2][i]}deg` }} />
              ))}
            </span>
            <span>
              <span className="display title-md">Write on the wall</span>
              <span className="max-w-[34ch] text-muted">A note to the studio, or to whoever comes after you. The studio answers.</span>
            </span>
          </Link>
        </div>
      </section>

      {/* ───── The apps ───── */}
      <section className="section border-t border-[var(--line)]" aria-labelledby="apps-title">
        <div className="wrap">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 id="apps-title" className="title-md">
              Built on the <span className="italic-serif text-gold">side</span>
            </h2>
            <Link href="/apps" className="btn">
              All six apps <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
          <ul className="app-tiles">
            {apps.map((a) => (
              <li key={a.slug}>
                <Link href={`/apps/${a.slug}`} style={{ ["--accent" as string]: a.accent }}>
                  <span className="app-tile-art">
                    <AppMark slug={a.slug} />
                  </span>
                  <span className="display text-xl">{a.title}</span>
                  <span className="text-sm text-muted">{a.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───── Waterdrop: every build ───── */}
      <section className="section relative overflow-hidden border-t border-[var(--line)]" aria-labelledby="wd-title">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_80%_40%,oklch(0.75_0.12_228/.12),transparent_70%)]" />
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 id="wd-title" className="title-md">
              One drop, <span className="italic-serif text-water">{eras.length} builds</span>
            </h2>
            <p className="mt-4 max-w-[56ch] text-muted">
              Waterdrop Survivor began as a page in a phone browser. Every version since is on one page, first to last, with the videos from the first week.
            </p>
            <ol className="lineage">
              {eras.map((era, i) => (
                <li key={era.id}>
                  <Link href={`/games/waterdrop#${era.anchor}`}>
                    <span className="mono text-xs text-water">{String(i + 1).padStart(2, "0")}</span>
                    <span>{era.title.split(":")[0]}</span>
                    <span className="text-xs text-dim">{era.span}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div className="mx-auto w-[min(300px,64vw)]">
            <div className="frame aspect-[1179/1748] rotate-2 shadow-[0_40px_120px_oklch(0_0_0/.6)]">
              <Image src="/media/waterdrop/poster-s.webp" alt="The Waterdrop Survivor mascot on Mayan stones, cigar and revolver" fill sizes="300px" className="object-cover" />
            </div>
            <p className="mt-5 text-center text-sm text-muted">{stats.map((s) => `${s.value} ${s.label.toLowerCase()}`).join(" · ")}</p>
          </div>
        </div>
      </section>

      {/* ───── Latest work ───── */}
      <section className="section border-t border-[var(--line)]" aria-labelledby="road-title">
        <div className="wrap">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 id="road-title" className="title-md">
              Latest <span className="italic-serif text-gold">from the desk</span>
            </h2>
            <Link href="/roadmap" className="btn">
              Full roadmap <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
          <ol className="grid gap-px border border-[var(--line)] bg-[var(--line)] md:grid-cols-3">
            {latest.map((row) => {
              const game = getEntry(row.gameId)
              return (
                <li key={row.id} className="flex flex-col gap-3 bg-[var(--bg)] p-6">
                  <p className="flex items-center justify-between gap-3 text-sm">
                    <span style={{ color: game?.accent }}>{game?.title}</span>
                    <time dateTime={row.date ?? undefined} className="text-dim">
                      {prettyDate(row.date)}
                    </time>
                  </p>
                  <h3 className="display text-xl">{row.title}</h3>
                  <p className="text-sm text-muted">{row.detail}</p>
                  {row.next ? <p className="mt-auto pt-3 text-sm text-dim">Next: {row.next}</p> : null}
                </li>
              )
            })}
          </ol>
        </div>
      </section>
    </>
  )
}
