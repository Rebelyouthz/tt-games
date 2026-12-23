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
    <div className="pt-[calc(var(--header-h)+2.2rem)] pb-10">
      <header className="wrap mb-7 text-center">
        <h1 className="title-xl">
          <MoltenText text="Done," />{" "}
          <span className="italic-serif text-gold">
            <MoltenText text="and next" />
          </span>
        </h1>
      </header>
      <Suspense>
        <RoadmapBoard />
      </Suspense>
    </div>
  )
}
