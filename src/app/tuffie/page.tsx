import { TuffieDen } from "@/components/tuffie-den"
import { share } from "@/lib/share"

export const metadata = share("/tuffie", "tuffie", "Your Tuffie", "Every TT Games account is a Tuffie: a creature of molten gold that hatches from an egg and grows as you follow the games.")

export default function Page() {
  return <TuffieDen />
}
