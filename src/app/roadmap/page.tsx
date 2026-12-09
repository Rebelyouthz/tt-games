import { MoltenText } from "@/components/fx"
import { RoadmapBoard } from "@/components/roadmap-board"
import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Roadmap",
  description: "What is done, the date on it, and the next step, for every TT Games project. Plus the long-range plans from each game's design documents.",
}

export default function Page() {
  return (
    <div className="pt-[calc(var(--header-h)+4rem)]">
      <header className="wrap mb-14 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <p className="kicker">Roadmap</p>
          <h1 className="title-xl mt-5">
            <MoltenText text="Done," />{" "}
            <span className="italic-serif text-gold">
              <MoltenText text="and next" />
            </span>
          </h1>
        </div>
        <p className="lede text-muted">Dated milestones from the commit history and the builds, newest first, and the long plans each game is working through.</p>
      </header>
      <Suspense>
        <RoadmapBoard />
      </Suspense>
    </div>
  )
}
