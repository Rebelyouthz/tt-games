import { asset } from "@/lib/asset"
import { Shorts } from "@/components/shorts"
import { CrateStory } from "@/components/crate-story"
import { HeroShader } from "@/components/hero-shader"
import { Film } from "@/components/media"
import { ShelfScroll, type ShelfCard } from "@/components/shelf-scroll"
import { getEntry, roadmapSeed } from "@/data/catalog"
import { prettyDate } from "@/lib/dates"
import { eras, phoneAlpha, stats } from "@/data/waterdrop"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

export const metadata: Metadata = { title: { absolute: "TT Games — TimmieTooth Games" } }

const shelf: ShelfCard[] = [
  { id: "unremembered", href: "/games/unremembered", meta: ["Godot 4.7", "Pixel 2.5D ARPG", "Private build"] },
  { id: "hnt", href: "/games/hnt", meta: ["Godot 4.7", "Co-op beat 'em up", "14 maps"] },
  { id: "core", href: "/games/waterdrop", meta: ["5 stacks", "9 builds", "800+ commits"], loop: "/media/loops/remnant" },
  { id: "overlev", href: "/games/overlev", meta: ["Canvas", "Swedish", "New"] },
].map(({ id, href, meta, loop }) => {
  const e = getEntry(id)!
  return { id, href, meta, title: e.title, chapter: e.chapter ?? "", kicker: e.kicker, tagline: e.tagline, accent: e.accent, loop: loop ?? e.loop, still: e.still }
})

const words = ["Unremembered", "HnT", "Waterdrop Survivor", "Remnant", "Överlev", "Godot 4.7", "PixiJS", "Three.js", "Pixel art", "Co-op", "Roguelike", "Made at night"]

export default function Page() {
  const latest = roadmapSeed.filter((row) => row.date).slice(0, 3)
  return (
    <>
      {/* ───── Hero ───── */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden" aria-labelledby="hero-title">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_50%_55%,oklch(0.28_0.08_40/.55),transparent_70%),var(--bg-sunk)]" />
        <HeroShader className="absolute inset-0 -z-10 h-full w-full opacity-0 transition-opacity duration-[1.6s] data-[ready=true]:opacity-100" />
        <div className="wrap flex flex-1 flex-col items-center justify-center pt-[var(--header-h)] text-center">
          <p className="kicker reveal">TimmieTooth Games</p>
          <h1 id="hero-title" className="mt-6 w-[min(760px,88vw)]">
            <picture>
              <source srcSet={asset("/brand/tt-logo.avif")} type="image/avif" />
              <img
                src={asset("/brand/tt-logo.webp")}
                alt="TT Games"
                width={1400}
                height={939}
                fetchPriority="high"
                className="h-auto w-full drop-shadow-[0_30px_60px_oklch(0.5_0.18_27/.35)]"
              />
            </picture>
          </h1>
          <p className="italic-serif mt-4 max-w-[24ch] text-[length:var(--step-2)] leading-tight text-paper/90">
            Forgotten heroes, furious families and one very small drop.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="#reel" className="btn btn-solid">
              <svg viewBox="0 0 24 24" className="size-3.5 fill-current" aria-hidden>
                <path d="M7 4.5v15l12-7.5z" />
              </svg>
              Watch the reel
            </Link>
            <Link href="/games" className="btn bg-black/30 backdrop-blur">
              Enter the games <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
        </div>
        <div className="wrap flex items-end justify-between gap-6 pb-8">
          <Link href="/games/overlev" className="group flex items-center gap-3 text-left">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--night)] opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2.5 rounded-full bg-[var(--night)]" />
            </span>
            <span className="text-sm text-muted group-hover:text-paper">
              <span className="kicker mr-2 text-[var(--night)]">New</span>Överlev, out December 2026
            </span>
          </Link>
          <span className="kicker hidden text-dim md:block">Scroll</span>
        </div>
      </section>

      {/* ───── Marquee ───── */}
      <div className="marquee border-y border-[var(--line)] py-5" aria-hidden>
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 gap-12 pr-12">
              {words.map((w) => (
                <span key={w + k} className="italic-serif text-3xl whitespace-nowrap text-muted md:text-4xl">
                  {w} <span className="not-italic text-gold">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───── Showreel ───── */}
      <section id="reel" className="section" aria-labelledby="reel-title">
        <div className="wrap">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="kicker">Showreel 2026</p>
              <h2 id="reel-title" className="title-lg mt-5">
                Cut from <span className="italic-serif text-gold">real captures.</span>
              </h2>
            </div>
            <p className="lede text-muted">No mock-ups. Every frame is from a build: Unremembered, HnT, the Waterdrop line from the phone alpha to Remnant, and Överlev.</p>
          </div>
          <div className="reveal-clip">
            <Film base="/media/film/reel" title="TT Games, Showreel 2026" meta="Silent · 0:38" />
          </div>
          <div className="mt-16">
            <p className="kicker mb-6">Highlights</p>
            <Shorts />
          </div>
        </div>
      </section>

      {/* ───── The shelf ───── */}
      <ShelfScroll items={shelf} />

      {/* ───── Once Upon a Crate ───── */}
      <CrateStory />

      {/* ───── Waterdrop evolution teaser ───── */}
      <section className="section relative overflow-hidden" aria-labelledby="wd-title">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_80%_40%,oklch(0.75_0.12_228/.12),transparent_70%)]" />
        <div className="wrap grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="kicker text-water">Waterdrop Survivor · Feb → Nov 2026</p>
            <h2 id="wd-title" className="title-lg mt-5">
              One drop.
              <br />
              <span className="italic-serif text-water">Nine builds.</span>
            </h2>
            <p className="lede mt-8 text-muted">
              It started as a Three.js page played on a phone, version 0.001. Then 3D, then flat canvas, then PixiJS, then a native Godot blueprint, then Remnant. This is the whole experiment, in order, with the videos from the very first week.
            </p>
            <dl className="mt-10 grid grid-cols-4 gap-4 border-y border-[var(--line)] py-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="kicker text-[0.68rem] text-dim">{s.label}</dt>
                  <dd className="display mt-1 text-3xl md:text-4xl">{s.value}</dd>
                </div>
              ))}
            </dl>
            <ol className="mt-8 flex flex-wrap gap-2">
              {eras.map((era) => (
                <li key={era.id}>
                  <Link href={`/games/waterdrop#${era.anchor}`} className="chip hover:border-[var(--water)] hover:text-paper">
                    {era.span.split(" ")[0]} · {era.title.split(":")[0]}
                  </Link>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="https://rebelyouthz.github.io/waterdroppixi-2026-10-02/" target="_blank" rel="noreferrer" className="btn btn-solid" data-cursor="Play">
                ▶ Play it now
              </a>
              <Link href="/games/waterdrop" className="btn">
                Follow the drop <span className="arrow" aria-hidden>→</span>
              </Link>
            </div>
          </div>
          <div className="relative mx-auto flex items-end gap-5">
            <div className="phone -rotate-6 max-md:hidden">
              <Image src={phoneAlpha[3].src} alt={phoneAlpha[3].alt} width={590} height={1279} sizes="280px" />
            </div>
            <div className="frame aspect-[1179/1748] w-[min(380px,80vw)] rotate-2 shadow-[0_40px_120px_oklch(0_0_0/.6)]">
              <Image src="/media/waterdrop/poster.webp" alt="The Waterdrop Survivor mascot on Mayan stones, cigar and revolver" fill sizes="380px" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* ───── Roadmap teaser ───── */}
      <section className="section border-t border-[var(--line)]" aria-labelledby="road-title">
        <div className="wrap">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="kicker">Roadmap</p>
              <h2 id="road-title" className="title-md mt-5">
                Latest <span className="italic-serif text-gold">from the desk</span>
              </h2>
            </div>
            <Link href="/roadmap" className="btn">
              Full roadmap <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
          <ol className="reveal-up grid gap-px overflow-hidden border border-[var(--line)] bg-[var(--line)] md:grid-cols-3">
            {latest.map((row) => {
              const game = getEntry(row.gameId)
              return (
                <li key={row.id} className="flex flex-col gap-4 bg-[var(--bg)] p-8">
                  <p className="flex items-center justify-between gap-3">
                    <time dateTime={row.date ?? undefined} className="kicker">
                      {prettyDate(row.date)}
                    </time>
                    <span className="chip" style={{ color: game?.accent }}>
                      {game?.title}
                    </span>
                  </p>
                  <h3 className="display text-2xl">{row.title}</h3>
                  <p className="text-sm text-muted">{row.detail}</p>
                  <p className="mt-auto border-t border-[var(--line)] pt-4 text-sm">
                    <span className="kicker mr-2 text-dim">Next</span>
                    {row.next}
                  </p>
                </li>
              )
            })}
          </ol>
        </div>
      </section>
    </>
  )
}
