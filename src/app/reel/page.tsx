import { MoltenText } from "@/components/fx"
import { Film } from "@/components/media"
import { Rack } from "@/components/rack"
import { rack } from "@/data/films"
import { channel } from "@/data/waterdrop"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Trailers",
  description: "One trailer per game, cut from the actual builds: fights, menus, skill trees and level-ups, with sound.",
  openGraph: { images: ["/media/film/zero-point-trailer.webp"] },
}

export default function Page() {
  return (
    <div className="pt-[calc(var(--header-h)+2.5rem)]">
      <header className="wrap mb-8">
        <h1 className="title-lg">
          <MoltenText text="The" />{" "}
          <span className="italic-serif text-gold">
            <MoltenText text="trailers" />
          </span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-muted">Pull a case from the rack. Every shot is the game running, so turn the sound on.</p>
      </header>

      <section className="wrap max-w-[78rem]" aria-label="Trailers, game by game">
        <Rack films={rack} />
      </section>

      <section className="wrap section mt-14 border-t border-[var(--line)]" aria-labelledby="comic">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-end">
          <div>
            <h2 id="comic" className="title-md">
              Once Upon <span className="italic-serif text-[var(--parchment)]">a Crate</span>
            </h2>
            <p className="mt-6 text-muted">The opening of Unremembered as a motion comic: twelve painted panels and the lines from the intro script.</p>
          </div>
          <Film base="/media/film/crate" title="Once Upon a Crate" meta="Motion comic · 0:44" />
        </div>
        <p className="mt-16 text-muted">
          The early Waterdrop Survivor videos are on the{" "}
          <Link href="/games/waterdrop" className="text-paper underline decoration-[var(--line-strong)]">
            Waterdrop page
          </Link>{" "}
          and on{" "}
          <a href={channel.url} target="_blank" rel="noreferrer" className="text-paper underline decoration-[var(--line-strong)]">
            YouTube, {channel.handle}
          </a>
          .
        </p>
      </section>
    </div>
  )
}
