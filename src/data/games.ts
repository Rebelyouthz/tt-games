import { getEntry } from "@/data/catalog"

/** The one place that decides the order of the games. Every menu, deck, list and trailer row follows it. */
export const gameOrder = ["zero-point", "abyssal-slime", "unremembered", "core", "hnt", "overlev"]

export type Game = {
  id: string
  href: string
  title: string
  chapter: string
  kicker: string
  tagline: string
  accent: string
  /** Base path of the gameplay loop; `${loop}.webp` is its still. */
  loop: string
  status: string
  meta: string[]
  alpha: boolean
}

const meta: Record<string, string[]> = {
  "zero-point": ["Three.js", "Survivor ARPG"],
  "abyssal-slime": ["PixiJS", "Roguelite"],
  unremembered: ["Godot 4.7", "Pixel 2.5D ARPG"],
  core: ["Every build, one page", "Survivor"],
  hnt: ["Godot 4.7", "Co-op brawler"],
  overlev: ["Canvas", "In Swedish"],
}

export const games: Game[] = gameOrder.map((id) => {
  const e = getEntry(id)!
  return {
    id,
    href: id === "core" ? "/games/waterdrop" : `/games/${id}`,
    title: e.title,
    chapter: e.chapter ?? "",
    kicker: e.kicker,
    tagline: e.tagline,
    accent: e.accent,
    loop: e.loop ?? "/media/loops/pixi",
    status: e.statusLabel,
    meta: meta[id] ?? [],
    alpha: e.status === "playable",
  }
})

/** The builds of the Waterdrop series: one game on the roadmap, whichever build a line belongs to. */
export const seriesIds = ["core", "remnant", "v4", "sandbox"]
