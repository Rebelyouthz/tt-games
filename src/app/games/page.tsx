import { LoopVideo } from "@/components/media"
import { games } from "@/data/games"
import { eras } from "@/data/waterdrop"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Games",
  description: "Zero Point: Recalled, Abyssal Slime, Unremembered, the Waterdrop Survivor series, HnT and Överlev.",
}

export default function Page() {
  return (
    <div className="pt-[calc(var(--header-h)+2.5rem)] pb-10">
      <header className="wrap mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="title-lg">
          The <span className="italic-serif text-gold">games</span>
        </h1>
        <p className="max-w-[44ch] text-muted">Five standalone worlds and one series, Waterdrop Survivor, with all {eras.length} of its builds on one page.</p>
      </header>
      <ul className="wrap game-grid">
        {games.map((g, i) => (
          <li key={g.id} style={{ ["--accent" as string]: g.accent }}>
            <Link href={g.href} data-cursor="Enter" className="game-tile">
              <LoopVideo base={g.loop} eager={i === 0} />
              <span className="deck-shade" />
              <span className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                <span className="kicker block" style={{ color: g.accent }}>
                  {g.chapter} · {g.kicker}
                </span>
                <h2 className={`${i < 2 ? "title-md" : "title-sm"} mt-2`}>{g.title}</h2>
                <span className="mt-2 block max-w-[46ch] text-sm text-paper/85">{g.tagline}</span>
                <span className="mt-3 block text-xs text-muted">{[g.status, ...g.meta].join(" · ")}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
