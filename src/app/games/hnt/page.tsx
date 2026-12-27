import { GameView } from "@/components/game-view"
import { share } from "@/lib/share"

export const metadata = share("/games/hnt", "hnt", "HnT", "Father and Son. A co-op pixel beat 'em up: one night, fourteen maps and a film between every act.")

export default function Page() {
  return <GameView id="hnt" />
}
