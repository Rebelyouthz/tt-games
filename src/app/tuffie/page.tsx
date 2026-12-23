import { TuffieDen } from "@/components/tuffie-den"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Your Tuffie",
  description: "Every TT Games account is a Tuffie: a creature of molten gold that hatches from an egg and grows as you follow the games.",
}

export default function Page() {
  return <TuffieDen />
}
