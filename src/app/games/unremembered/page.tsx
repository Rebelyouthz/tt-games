import { Gallery } from "@/components/gallery"
import { GameView } from "@/components/game-view"
import { Film } from "@/components/media"
import { storyArt } from "@/data/comic"
import { asset } from "@/lib/asset"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Unremembered",
  description: "Memories of the Forgotten. A detailed pixel 2.5D action RPG about a man with no memory and an Order that steals names.",
  openGraph: { images: ["/media/loops/unremembered.webp"] },
}

function Extra() {
  return (
    <section className="section border-t border-[var(--line)]" aria-labelledby="art">
      <div className="wrap space-y-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-end">
          <div>
            <p className="kicker">Opening film</p>
            <h2 id="art" className="title-md mt-5">
              Once Upon <span className="italic-serif text-[var(--parchment)]">a Crate</span>
            </h2>
            <p className="mt-6 prose-measure text-muted">
              The intro is told in painted comic panels before the first sword swing: the resistance cell, the stolen register, Stage Four and the sea. Here as a motion comic cut from the twelve panels, with the lines from the intro script.
            </p>
          </div>
          <Film base="/media/film/crate" title="Once Upon a Crate" meta="Motion comic · 0:44" />
        </div>

        <div>
          <p className="kicker mb-6">Story art · tap to enlarge</p>
          <Gallery
            label="Unremembered story art"
            items={storyArt.map((a) => ({ src: a.src, thumb: a.src.replace(".jpg", "-s.webp"), alt: a.alt, caption: a.caption }))}
            className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6"
            aspect="aspect-[4/3]"
            sizes="(min-width: 1024px) 16vw, (min-width: 768px) 33vw, 50vw"
          />
        </div>

        <figure className="frame">
          {/* eslint-disable-next-line @next/next/no-img-element -- its own srcset, no optimiser on static hosting */}
          <img
            src={asset("/media/unremembered-ash-turnaround.jpg")}
            srcSet={`${asset("/media/unremembered-ash-turnaround-s.webp")} 800w, ${asset("/media/unremembered-ash-turnaround.jpg")} 1536w`}
            alt="Ash turnaround: front, side and back reference for the 3D model"
            width={1536}
            height={1024}
            sizes="(min-width: 1400px) 1400px, 60vw"
            loading="lazy"
            decoding="async"
            className="h-auto w-full"
          />
          <figcaption className="absolute bottom-0 left-0 z-[2] p-5 text-sm text-muted">Ash, turnaround reference for the Blender model</figcaption>
        </figure>
      </div>
    </section>
  )
}

export default function Page() {
  return <GameView id="unremembered" extra={<Extra />} />
}
