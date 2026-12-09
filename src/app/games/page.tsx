import { MoltenText } from "@/components/fx"
import { LoopVideo } from "@/components/media"
import { entries } from "@/data/catalog"
import { prettyDate } from "@/lib/dates"
import { eras } from "@/data/waterdrop"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ViewTransition } from "react"

export const metadata: Metadata = {
  title: "Games",
  description: "Unremembered, HnT, the Waterdrop Survivor series and Överlev.",
}

const ids = ["unremembered", "hnt", "overlev"]

export default function Page() {
  const singles = ids.map((id) => entries.find((e) => e.id === id)!).filter(Boolean)
  const editions = entries.filter((e) => e.series === "waterdrop")
  return (
    <div className="pt-[calc(var(--header-h)+4rem)]">
      <header className="wrap mb-16 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <p className="kicker">Games</p>
          <h1 className="title-xl mt-5">
            <MoltenText text="The" />{" "}
            <span className="italic-serif text-gold">
              <MoltenText text="shelf" />
            </span>
          </h1>
        </div>
        <p className="lede text-muted">Three standalone worlds and one series that has been rebuilt more times than anyone should admit. Every card is a real capture.</p>
      </header>

      <ul className="wrap grid gap-6 lg:grid-cols-3">
        {singles.map((entry, i) => (
          <li key={entry.id} className={i === 0 ? "min-w-0 lg:col-span-2 lg:row-span-2" : "min-w-0"}>
            <Link href={`/games/${entry.id}`} data-cursor="Enter" className="group relative isolate flex h-full min-h-[420px] flex-col justify-end overflow-hidden border border-[var(--line)] p-7 transition-colors hover:border-[var(--line-strong)] md:p-10">
              <ViewTransition name={`game-${entry.id}`} share="morph">
                <div className="absolute inset-0 -z-10 transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.04]">
                  {entry.loop ? <LoopVideo base={entry.loop} eager={i === 0} /> : entry.still ? <Image src={entry.still} alt="" fill sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" /> : null}
                </div>
              </ViewTransition>
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--bg-sunk)] via-[var(--bg-sunk)]/40 to-transparent" />
              <p className="kicker" style={{ color: entry.accent }}>
                {entry.chapter ? `${entry.chapter} · ` : ""}
                {entry.genre}
              </p>
              <h2 className={`${i === 0 ? "title-lg max-sm:text-[clamp(2.2rem,11vw,3.4rem)]" : "title-md"} mt-4`}>{entry.title}</h2>
              <p className="italic-serif mt-3 max-w-[34ch] text-xl text-paper/85">{entry.tagline}</p>
              <p className="mt-6 flex flex-wrap gap-2">
                <span className={`chip bg-black/40 backdrop-blur status-${entry.status}`}>
                  <span className="dot" />
                  {entry.statusLabel}
                </span>
                <span className="chip bg-black/40 backdrop-blur">{entry.engine}</span>
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <section className="wrap section" aria-labelledby="series">
        <Link href="/games/waterdrop" data-cursor="Enter" className="group relative isolate grid overflow-hidden border border-[var(--line)] transition-colors hover:border-[var(--water)] lg:grid-cols-[1fr_1.1fr]">
          <div className="relative min-h-[420px]">
            <Image src="/media/waterdrop/poster.webp" alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.04]" />
          </div>
          <div className="flex flex-col justify-end gap-6 p-8 md:p-12">
            <p className="kicker text-water">III · The series</p>
            <h2 id="series" className="title-lg">Waterdrop Survivor</h2>
            <p className="italic-serif text-xl text-paper/85">One drop. Every engine. Still trying to get home.</p>
            <p className="text-muted">
              From a Three.js page on a phone in February to Remnant in November: {eras.length} builds, {editions.length} editions, all on one page, in order.
            </p>
            <ul className="flex flex-wrap gap-2">
              {editions.map((e) => (
                <li key={e.id} className="chip">
                  {e.title} · {prettyDate(e.updated).replace(/^\d+ /, "")}
                </li>
              ))}
            </ul>
            <span className="btn self-start">
              Follow the drop <span className="arrow" aria-hidden>→</span>
            </span>
          </div>
        </Link>
      </section>
    </div>
  )
}
