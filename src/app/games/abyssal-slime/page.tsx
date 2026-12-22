import { GameView } from "@/components/game-view"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Abyssal Slime",
  description: "A lab slime with a gun falls three kilometres down a mine with a saw for a ceiling. Six zones, six bosses, one way out.",
  openGraph: { images: ["/media/film/abyssal-slime-trailer.webp"] },
}

export default function Page() {
  return <GameView id="abyssal-slime" />
}
