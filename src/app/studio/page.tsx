import { MoltenText } from "@/components/fx"
import { Devlog } from "@/components/devlog"
import { channel } from "@/data/waterdrop"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Studio",
  description: "TT Games is TimmieTooth Games: a small studio making Unremembered, HnT, the Waterdrop Survivor series and Överlev.",
}

const rules = [
  ["Playable first", "Every idea becomes a build you can run. Waterdrop Survivor has been rebuilt nine times because each version had to be played to be judged."],
  ["Real captures only", "Everything on this site is cut from the games themselves. No mock-ups, no concept art pretending to be gameplay."],
  ["Reach the ending", "The rule V4 is built around: none of the prototypes reached a real ending. The next one has to."],
  ["Weight in every hit", "Light, light, heavy. A cut at the neck should feel like one. Combat is designed body first, numbers second."],
]

const tools = ["Godot 4.7", "GDScript", "PixiJS", "Three.js", "React", "Canvas 2D", "Base44", "Blender", "Pixel art", "ffmpeg"]

const year = [
  ["Feb", "Waterdrop Survivor v0.001 on a phone; the first five videos"],
  ["Apr", "Sandbox 2.0 in Three.js, 424 commits by June"],
  ["Jun", "The 2D turn: canvas, React, then PixiJS"],
  ["Jul", "The V4 native blueprint"],
  ["Oct", "HnT reaches fourteen maps; Unremembered's opening checkpoint"],
  ["Nov", "Remnant, Chapter 2; the Unremembered ident and opening comic"],
  ["Dec", "Överlev, with Instinct"],
]

export default function Page() {
  return (
    <div className="pt-[calc(var(--header-h)+4rem)]">
      <header className="wrap grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        <div>
          <p className="kicker">Studio</p>
          <h1 className="title-xl mt-5">
            <MoltenText text={"Timmie\u200BTooth"} />
            <br />
            <span className="italic-serif text-gold">
              <MoltenText text="Games" />
            </span>
          </h1>
          <p className="lede mt-8 text-muted">
            TT Games is a small studio that makes games at night. Godot for the big worlds, the browser for the fast experiments, and a stubborn habit of building the same idea again until it is right.
          </p>
        </div>
        <div className="frame aspect-[1400/939] bg-[radial-gradient(closest-side,oklch(0.52_0.18_27/.25),transparent)]">
          <Image src="/brand/tt-logo.webp" alt="The TT Games mark: gold letters, a red channel and drops that keep moving" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-contain p-8" />
        </div>
      </header>

      <section className="wrap section" aria-labelledby="rules">
        <h2 id="rules" className="title-md mb-12">
          How the work <span className="italic-serif text-gold">gets done</span>
        </h2>
        <ol className="reveal-up grid gap-px border border-[var(--line)] bg-[var(--line)] md:grid-cols-2">
          {rules.map(([title, body], i) => (
            <li key={title} className="bg-[var(--bg)] p-8 md:p-10">
              <span className="mono text-sm text-gold">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display mt-4 text-3xl">{title}</h3>
              <p className="mt-3 text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap section border-t border-[var(--line)]" aria-labelledby="year">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="year" className="title-md">
              2026, <span className="italic-serif text-gold">month by month</span>
            </h2>
            <p className="mt-6 text-muted">The year the studio got its name, its mark and four worlds.</p>
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tools">
              {tools.map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <ol className="border-l border-[var(--line)]">
            {year.map(([m, text]) => (
              <li key={m} className="relative grid grid-cols-[4rem_1fr] gap-4 py-4 pl-8">
                <span className="absolute top-6 -left-[5px] size-2.5 rounded-full bg-gold" aria-hidden />
                <span className="kicker pt-1">{m}</span>
                <span className="text-lg">{text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap section border-t border-[var(--line)]" aria-labelledby="devlog">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="devlog" className="title-md">
              Devlog
            </h2>
            <div className="mt-10 flex flex-wrap gap-3">
              <a className="btn" href={channel.url} target="_blank" rel="noreferrer">
                YouTube {channel.handle} ↗
              </a>
              <a className="btn" href="https://github.com/Rebelyouthz" target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
              <Link className="btn" href="/press">
                Press kit <span className="arrow" aria-hidden>→</span>
              </Link>
            </div>
          </div>
          <Devlog />
        </div>
      </section>
    </div>
  )
}
