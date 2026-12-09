import { Shorts } from "@/components/shorts"
import { MoltenText } from "@/components/fx"
import { Film, LoopVideo, YouTube } from "@/components/media"
import { youtube, channel } from "@/data/waterdrop"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Showreel",
  description: "Films cut from real captures: the TT Games showreel, the Once Upon a Crate motion comic and a loop from every game.",
  openGraph: { images: ["/media/film/reel.webp"] },
}

const loops = [
  { base: "/media/loops/unremembered", title: "Unremembered", note: "Ash on the road out of Reedwake", href: "/games/unremembered" },
  { base: "/media/loops/hnt", title: "HnT", note: "Three nights ago, at the hideout", href: "/games/hnt" },
  { base: "/media/loops/remnant", title: "Remnant", note: "Waves near the crash debris", href: "/games/waterdrop#remnant" },
  { base: "/media/loops/overlev-swarm", title: "Överlev", note: "Kista City, a sevenfold megakill", href: "/games/overlev" },
]

export default function Page() {
  return (
    <div className="pt-[calc(var(--header-h)+4rem)]">
      <header className="wrap mb-14">
        <p className="kicker">Cutting room</p>
        <h1 className="title-xl mt-5">
          <MoltenText text="Show" />
          <span className="italic-serif text-gold">
            <MoltenText text="reel" />
          </span>
        </h1>
        <p className="lede mt-8 text-muted">Everything here was cut for this site from captures of the actual builds, title cards set in the studio type, encoded in AV1 with an H.264 fallback.</p>
      </header>

      <section className="wrap" aria-label="Studio showreel">
        <Film base="/media/film/reel" title="TT Games, Showreel 2026" meta="Silent · 0:38 · 1080p" />
      </section>

      <section className="wrap section" aria-labelledby="comic">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-end">
          <div>
            <p className="kicker">Unremembered</p>
            <h2 id="comic" className="title-md mt-5">
              Once Upon <span className="italic-serif text-[var(--parchment)]">a Crate</span>
            </h2>
            <p className="mt-6 text-muted">The opening comic as a motion comic: twelve panels, a slow camera on each, and the lines from the intro script as subtitles.</p>
          </div>
          <Film base="/media/film/crate" title="Once Upon a Crate" meta="Motion comic · 0:44" />
        </div>
      </section>

      <section className="wrap section border-t border-[var(--line)]" aria-labelledby="highlights">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <h2 id="highlights" className="title-md">
            High<span className="italic-serif text-gold">lights</span>
          </h2>
          <p className="max-w-md text-muted">Vertical cuts for TikTok, Shorts and Reels. The crop follows the action, the way clipping tools follow a face.</p>
        </div>
        <Shorts />
      </section>

      <section className="wrap section border-t border-[var(--line)]" aria-labelledby="loops">
        <h2 id="loops" className="title-md mb-10">
          Loops
        </h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {loops.map((l) => (
            <li key={l.base}>
              <Link href={l.href} className="group block">
                <div className="frame aspect-video">
                  <LoopVideo base={l.base} label={`${l.title}: ${l.note}`} />
                </div>
                <p className="mt-4 flex items-baseline justify-between gap-4">
                  <span className="display text-2xl group-hover:text-gold">{l.title}</span>
                  <span className="text-sm text-muted">{l.note}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section border-t border-[var(--line)]" aria-labelledby="yt">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <h2 id="yt" className="title-md">
            On <span className="italic-serif text-gold">YouTube</span>
          </h2>
          <a className="btn" href={channel.url} target="_blank" rel="noreferrer">
            {channel.handle} ↗
          </a>
        </div>
        <p className="mb-8 max-w-2xl text-muted">
          The Waterdrop Survivor videos, oldest first. The whole record of the first build is here; the full story is on the{" "}
          <Link href="/games/waterdrop" className="text-paper underline decoration-[var(--line-strong)]">
            Waterdrop page
          </Link>
          .
        </p>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {youtube.map((v) => (
            <li key={v.id}>
              <YouTube id={v.id} title={v.title} date={v.date} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
