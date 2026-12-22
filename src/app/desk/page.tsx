import { Desk } from "@/components/desk"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "The desk", robots: { index: false, follow: false } }

export default function Page() {
  return (
    <div className="wrap pt-[calc(var(--header-h)+2.5rem)] pb-20">
      <h1 className="title-lg mb-8">The desk</h1>
      <Desk />
    </div>
  )
}
