import { MoltenText } from "@/components/fx"
import { Inbox } from "@/components/inbox"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Inbox", description: "Letters from TimmieTooth Games, and a private line back to the studio." }

export default function Page() {
  return (
    <div className="wrap pt-[calc(var(--header-h)+2.5rem)] pb-24">
      <h1 id="write" className="title-lg mb-8">
        <MoltenText text="The" />{" "}
        <span className="italic-serif text-gold">
          <MoltenText text="post" />
        </span>
      </h1>
      <Inbox />
    </div>
  )
}
