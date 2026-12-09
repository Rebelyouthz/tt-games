import { GameView } from "@/components/game-view"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "HnT",
  description: "Father and Son. A co-op pixel beat 'em up: one night, fourteen maps and a film between every act.",
  openGraph: { images: ["/media/loops/hnt.webp"] },
}

export default function Page() {
  return <GameView id="hnt" />
}
