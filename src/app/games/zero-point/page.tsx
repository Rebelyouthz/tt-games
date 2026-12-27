import { GameView } from "@/components/game-view"
import { share } from "@/lib/share"

export const metadata = share("/games/zero-point", "zero-point", "Zero Point: Recalled", "A mother steps out of a time capsule by Stonehenge, a lifetime late. A 3D survivor action RPG with a katana, guns and a camp.")

export default function Page() {
  return <GameView id="zero-point" />
}
