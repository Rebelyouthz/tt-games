import { GameView } from "@/components/game-view"
import { share } from "@/lib/share"

export const metadata = share("/games/abyssal-slime", "abyssal-slime", "Abyssal Slime", "A lab slime with a gun falls three kilometres down a mine with a saw for a ceiling. Six zones, six bosses, one way out.")

export default function Page() {
  return <GameView id="abyssal-slime" />
}
