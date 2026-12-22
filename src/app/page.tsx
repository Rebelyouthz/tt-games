import { Deck } from "@/components/deck"
import { Film } from "@/components/media"
import { getEntry, roadmapSeed } from "@/data/catalog"
import { gameTrailers, studioFilm } from "@/data/films"
import { eras, stats } from "@/data/waterdrop"
import { prettyDate } from "@/lib/dates"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

export const metadata: Metadata = { title: { absolute: "TT Games — TimmieTooth Games" } }

export default function Page() {
  const latest = roadmapSeed.filter((row) => row.date).slice(0, 3)
  const lead = studioFilm.ready ? { ...studioFilm, hook: "All six games in one cut." } : gameTrailers[0]
  return (
    <>
      <Deck />

      {/* ───── Trailer ───── */}
      <section id="reel" className="section" aria-labelledby="reel-title">
        <div className="wrap">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 id="reel-title" className="title-md">
              Cut from <span className="italic-serif text-gold">real captures</span>
            </h2>
            <Link href="/reel" className="btn">
              All trailers <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
          <div className="reveal-clip">
            <Film base={lead.base} title={lead.title} meta={`${lead.length} · with sound`} />
          </div>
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
              <Image src="/media/waterdrop/poster.webp" alt="The Waterdrop Survivor mascot on Mayan stones, cigar and revolver" fill sizes="300px" className="object-cover" />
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
