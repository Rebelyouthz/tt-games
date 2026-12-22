import { asset } from "@/lib/asset"
import { MoltenText } from "@/components/fx"
import { entries } from "@/data/catalog"
import { pitches } from "@/data/pitch"
import { channel } from "@/data/waterdrop"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Press kit",
  description: "Fact sheets, logos, key art, screenshots and films for TimmieTooth Games and its games. Free to use in coverage.",
}

const studioFacts = [
  { label: "Studio", value: "TimmieTooth Games (TT Games)" },
  { label: "Team", value: "Solo developer" },
  { label: "Games", value: "Unremembered, HnT, Överlev, Waterdrop Survivor" },
  { label: "Engines", value: "Godot 4.7, PixiJS, canvas" },
  { label: "Channels", value: `YouTube ${channel.handle} · GitHub Rebelyouthz` },
]

const shots: Record<string, { src: string; alt: string }[]> = {
  unremembered: [
    { src: "/media/unremembered-title.jpg", alt: "Unremembered title screen" },
    { src: "/media/unremembered-combat.jpg", alt: "Unremembered combat" },
    { src: "/media/unremembered-ash-turnaround.jpg", alt: "Ash character turnaround" },
    { src: "/media/comic/crate-01.jpg", alt: "Once Upon a Crate, panel 1" },
  ],
  hnt: [
    { src: "/media/hnt-hideout.jpg", alt: "HnT hideout" },
    { src: "/media/hnt-street.jpg", alt: "HnT street" },
  ],
  overlev: [{ src: "/media/loops/overlev.webp", alt: "Överlev gameplay" }],
  core: [
    { src: "/media/waterdrop/poster.webp", alt: "Waterdrop Survivor key art" },
    { src: "/media/waterdrop-forms.jpg", alt: "Waterdrop Survivor, choose your form" },
    { src: "/media/remnant-title.jpg", alt: "Waterdrop Survivor: Remnant title" },
    { src: "/media/remnant-fight.jpg", alt: "Waterdrop Survivor: Remnant fight" },
  ],
}

export default function Page() {
  return (
    <div className="wrap pt-[calc(var(--header-h)+4rem)] pb-24">
      <header className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <p className="kicker">Press kit</p>
          <h1 className="title-xl mt-5">
            <MoltenText text="Free to" />{" "}
            <span className="italic-serif text-gold">
              <MoltenText text="use" />
            </span>
          </h1>
          <p className="lede mt-6 max-w-2xl text-muted">Everything here may be used in articles, videos and streams about the games. Every image and film is a real capture. Credit TimmieTooth Games.</p>
        </div>
        <dl className="grid gap-px border border-[var(--line)] bg-[var(--line)]">
          {studioFacts.map((f) => (
            <div key={f.label} className="grid grid-cols-[7rem_1fr] gap-4 bg-[var(--bg)] px-5 py-3">
              <dt className="kicker text-[0.68rem] text-dim">{f.label}</dt>
              <dd className="text-sm">{f.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="section" aria-labelledby="logos">
        <h2 id="logos" className="title-md mb-8">
          Logo
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {[
            { src: "/brand/tt-logo.webp", label: "TT Games mark, WebP, 1400 px" },
            { src: "/brand/tt-logo.avif", label: "TT Games mark, AVIF, 1400 px" },
          ].map((l) => (
            <a key={l.src} href={asset(l.src)} download className="panel group block p-6">
              <div className="relative aspect-[1400/939]">
                <Image src="/brand/tt-logo.webp" alt="" fill sizes="(min-width: 640px) 45vw, 100vw" className="object-contain" />
              </div>
              <p className="mt-4 flex justify-between text-sm">
                <span>{l.label}</span>
                <span className="kicker">Download ↓</span>
              </p>
            </a>
          ))}
        </div>
      </section>

      {pitches.map((p) => {
        const e = entries.find((x) => x.id === p.id)
        if (!e) return null
        return (
          <section key={p.id} className="section border-t border-[var(--line)]" aria-labelledby={`press-${p.id}`}>
            <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
              <div>
                <p className="kicker" style={{ color: e.accent }}>
                  {e.genre}
                </p>
                <h2 id={`press-${p.id}`} className="title-md mt-4">
                  {e.title}
                </h2>
                <p className="mt-5 text-muted">{p.hook}</p>
                <dl className="mt-8 grid gap-2 text-sm">
                  {p.glance.map((g) => (
                    <div key={g.label} className="grid grid-cols-[6.5rem_1fr] gap-3">
                      <dt className="text-dim">{g.label}</dt>
                      <dd>{g.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={e.series ? "/games/waterdrop" : `/games/${e.id}`} className="btn">
                    Game page <span className="arrow" aria-hidden>→</span>
                  </Link>
                  {p.play ? (
                    <a href={p.play.href} className="btn" target="_blank" rel="noreferrer">
                      Play ↗
                    </a>
                  ) : null}
                </div>
              </div>
              <ul className="grid grid-cols-2 gap-4">
                {(shots[p.id] ?? []).map((s) => (
                  <li key={s.src}>
                    <a href={asset(s.src)} download className="group block">
                      <div className="frame relative aspect-video overflow-hidden">
                        <Image src={s.src} alt={s.alt} fill sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                      </div>
                      <p className="mt-2 flex justify-between gap-2 text-xs text-muted">
                        <span>{s.alt}</span>
                        <span className="kicker">↓</span>
                      </p>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )
      })}

      <section className="section border-t border-[var(--line)]" aria-labelledby="films">
        <h2 id="films" className="title-md mb-8">
          Films
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {[
            { href: "/media/film/reel.mp4", label: "TT Games showreel 2026, 0:38, 1080p H.264" },
            { href: "/media/film/crate.mp4", label: "Once Upon a Crate, Unremembered opening comic, 0:44, 1080p H.264" },
            { href: "/media/film/unremembered-teaser.mp4", label: "Unremembered trailer, 0:14, 1080p H.264" },
            { href: "/media/film/hnt-teaser.mp4", label: "HnT trailer, 0:12, 1080p H.264" },
            { href: "/media/film/overlev-teaser.mp4", label: "Överlev trailer, 0:16, 1080p H.264" },
            { href: "/media/film/waterdrop-teaser.mp4", label: "Waterdrop Survivor trailer, 0:16, 1080p H.264" },
          ].map((f) => (
            <li key={f.href}>
              <a href={asset(f.href)} download className="panel flex items-center justify-between gap-4 px-5 py-4">
                <span className="text-sm">{f.label}</span>
                <span className="kicker">Download ↓</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-dim">
          Questions and keys: message the studio on YouTube ({channel.handle}) or GitHub (Rebelyouthz).
        </p>
      </section>
    </div>
  )
}
