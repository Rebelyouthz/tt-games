import { MoltenText } from "@/components/fx"
import { Wall } from "@/components/wall"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "The wall", description: "Notes to the studio and to each other, pinned by the Tuffies of TT Games." }

export default function Page() {
  return (
    <div className="wrap pt-[calc(var(--header-h)+2.5rem)] pb-20">
      <h1 className="title-lg mb-8">
        <MoltenText text="The" />{" "}
        <span className="italic-serif text-gold">
          <MoltenText text="wall" />
        </span>
      </h1>
      <Wall />
    </div>
  )
}
