import { MoltenText } from "@/components/fx"
import { Inbox } from "@/components/inbox"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Inbox", description: "Letters from TimmieTooth Games: what shipped and what is next." }

export default function Page() {
  return (
    <div className="wrap pt-[calc(var(--header-h)+4rem)] pb-24">
      <header className="mb-14 max-w-3xl">
        <p className="kicker">Inbox</p>
        <h1 className="title-xl mt-5">
          <MoltenText text="Studio" />{" "}
          <span className="italic-serif text-gold">
            <MoltenText text="letters" />
          </span>
        </h1>
        <p className="lede mt-6 text-muted">What shipped, what is next, and the odd thing that went wrong. A new letter lands here with every update.</p>
      </header>
      <Inbox />
    </div>
  )
}
