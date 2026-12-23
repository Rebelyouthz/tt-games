import { GameView } from "@/components/game-view"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Zero Point: Recalled",
  description: "A mother steps out of a time capsule by Stonehenge, a lifetime late. A 3D survivor action RPG with a katana, guns and a camp.",
  openGraph: { images: ["/media/film/zero-point-trailer.webp"] },
}

export default function Page() {
  return <GameView id="zero-point" />
}
