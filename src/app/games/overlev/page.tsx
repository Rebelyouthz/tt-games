import { GameView } from "@/components/game-view"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Överlev",
  description: "TimmieTooth × Instinct. A pawn that fell off the board, six zones of Kista after midnight, and a King in H2O-Core.",
  openGraph: { images: ["/media/loops/overlev.webp"] },
}

const zones = [
  ["Kista City", "The rain never stopped in Kista. Something else started instead."],
  ["Tunnelbanan", "The trains stand still. The things in the dark no longer move slowly."],
  ["Körsbärsdalen", "The flowers still bloom. They smell of blood now."],
  ["Kyrkogården", "These graves are open. From the inside."],
  ["Industrin", "The machines are still running. Nobody knows who starts them."],
  ["H2O-Core", "The source. Everything led here. Survive."],
]

function Zones() {
  return (
    <section className="section border-t border-[var(--line)]" aria-labelledby="zones">
      <div className="wrap">
        <p className="kicker text-[var(--night)]">Six zones</p>
        <h2 id="zones" className="title-md mt-5 mb-12">
          Kista, <span className="italic-serif text-[var(--night)]">after midnight</span>
        </h2>
        <ol className="reveal-up grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
          {zones.map(([name, line], i) => (
            <li key={name} className="flex min-h-56 flex-col justify-between gap-8 bg-[var(--bg)] p-8">
              <span className="mono text-sm text-dim">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="display text-3xl">{name}</h3>
                <p className="italic-serif mt-3 text-lg text-muted">{line}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default function Page() {
  return <GameView id="overlev" extra={<Zones />} />
}
