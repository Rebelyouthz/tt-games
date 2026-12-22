import type { FanState, Stage } from "@/lib/fan"

/** Everything a Tuffie can eat, wear, live in and be sent out to do. */

export type Need = "food" | "joy" | "shine" | "rest"

/** `lasts` is how many hours a full need takes to run out. Nothing bad happens at zero: it sulks. */
export const needs: { id: Need; name: string; lasts: number; low: string }[] = [
  { id: "food", name: "Fed", lasts: 30, low: "is hungry" },
  { id: "joy", name: "Happy", lasts: 40, low: "wants to play" },
  { id: "shine", name: "Shine", lasts: 60, low: "has soot all over" },
  { id: "rest", name: "Rested", lasts: 48, low: "can hardly stand up" },
]

export type Dish = { id: string; name: string; line: string; price: number; food: number; joy: number }
export const dishes: Dish[] = [
  { id: "cinder", name: "Cinder crumbs", line: "Free, and it tastes like it.", price: 0, food: 30, joy: 0 },
  { id: "gold", name: "Molten gold", line: "One spoon. Do not blow on it.", price: 12, food: 60, joy: 8 },
  { id: "crystal", name: "Fried crystal", line: "From the deep end of the abyss.", price: 25, food: 80, joy: 25 },
  { id: "cake", name: "Lantern cake", line: "It comes lit.", price: 45, food: 100, joy: 60 },
]

export type Slot = "head" | "face" | "neck"
export type Wear = {
  id: string
  name: string
  slot: Slot
  /** Bought with sparks, or won: the trail of a game, a run of days, all the gems. */
  price?: number
  won?: { by: "trail"; game: string } | { by: "streak"; days: number } | { by: "gems" }
}
export const wardrobe: Wear[] = [
  { id: "horns", name: "Warden horns", slot: "head", won: { by: "trail", game: "zero-point" } },
  { id: "goggles", name: "Dive goggles", slot: "face", won: { by: "trail", game: "abyssal-slime" } },
  { id: "mask", name: "Missing page", slot: "face", won: { by: "trail", game: "unremembered" } },
  { id: "drophat", name: "Station helmet", slot: "head", won: { by: "trail", game: "waterdrop" } },
  { id: "tie", name: "Work tie", slot: "neck", won: { by: "trail", game: "hnt" } },
  { id: "rook", name: "Rook", slot: "head", won: { by: "trail", game: "overlev" } },
  { id: "scarf", name: "Blood scarf", slot: "neck", price: 60 },
  { id: "shades", name: "Night shades", slot: "face", price: 90 },
  { id: "tophat", name: "Tall hat", slot: "head", price: 140 },
  { id: "medal", name: "Seven-day medal", slot: "neck", won: { by: "streak", days: 7 } },
  { id: "halo", name: "Gem halo", slot: "head", won: { by: "gems" } },
]

/** What the window of the den looks out on. The pictures are frames from the games. */
export type Room = { id: string; name: string; price: number; view?: string }
export const rooms: Room[] = [
  { id: "forge", name: "The forge", price: 0 },
  { id: "zero-point", name: "Stone circle", price: 80, view: "/media/film/zero-point-trailer.webp" },
  { id: "abyssal-slime", name: "The abyss", price: 80, view: "/media/film/abyssal-slime-trailer.webp" },
  { id: "unremembered", name: "Forgotten coast", price: 120, view: "/media/film/unremembered-trailer.webp" },
  { id: "waterdrop", name: "The station", price: 120, view: "/media/film/waterdrop-trailer.webp" },
  { id: "hnt", name: "Night harbour", price: 160, view: "/media/film/hnt-trailer.webp" },
]

/** The games with a trail and a hidden gem: visit the page, see the trailer, find the gem. */
export const trailGames: { id: string; title: string; href: string; hint: string }[] = [
  { id: "zero-point", title: "Zero Point: Recalled", href: "/games/zero-point", hint: "Close to where the plans are." },
  { id: "abyssal-slime", title: "Abyssal Slime", href: "/games/abyssal-slime", hint: "It sank. Look near the bottom." },
  { id: "unremembered", title: "Unremembered", href: "/games/unremembered", hint: "Someone forgot it beside the story." },
  { id: "waterdrop", title: "Waterdrop Survivor", href: "/games/waterdrop", hint: "Among the very first builds." },
  { id: "hnt", title: "HnT", href: "/games/hnt", hint: "Pawned, under the facts." },
  { id: "overlev", title: "Överlev", href: "/games/overlev", hint: "One square past the last move." },
]

export type TrailStep = "visit" | "watch" | "gem"
export function trail(s: FanState, game: string): Record<TrailStep, boolean> {
  return {
    visit: Object.keys(s.claimed).some((k) => k === `visit:${game}` || (game === "waterdrop" && k === "visit:core")),
    watch: Boolean(s.claimed[`watch:/media/film/${game}-trailer`]),
    gem: s.gems.includes(game),
  }
}
export const trailDone = (s: FanState, game: string) => Object.values(trail(s, game)).every(Boolean)

export function owns(s: FanState, w: Wear) {
  if (s.owned.includes(w.id)) return true
  if (!w.won) return false
  if (w.won.by === "trail") return trailDone(s, w.won.game)
  if (w.won.by === "streak") return s.streak.best >= w.won.days
  return s.gems.length >= trailGames.length
}

/** Three small errands a day, the same for everybody that day. `counts` are kept per day in the store. */
export type Errand = { id: string; text: string; href?: string; need: number; pay: number }
const pool: Errand[] = [
  { id: "feed", text: "Feed your Tuffie", need: 1, pay: 10 },
  { id: "polish", text: "Rub the soot off", need: 1, pay: 10 },
  { id: "catch", text: "Catch 20 drops of gold", need: 20, pay: 20 },
  { id: "play", text: "Play Gold Rain twice", need: 2, pay: 15 },
  { id: "pet", text: "Pet it five times", need: 5, pay: 8 },
  { id: "pages", text: "Look in on two games", href: "/games", need: 2, pay: 15 },
  { id: "watch", text: "Watch a trailer", href: "/reel", need: 1, pay: 15 },
]
export function errands(day: string): Errand[] {
  let seed = [...day].reduce((n, c) => (n * 33 + c.charCodeAt(0)) >>> 0, 5381)
  const left = [...pool]
  return Array.from({ length: 3 }, () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return left.splice(Math.floor((seed / 2 ** 32) * left.length), 1)[0]
  })
}

export type Badge = { id: string; name: string; line: string; has: (s: FanState, stage: Stage) => boolean }
export const badges: Badge[] = [
  { id: "born", name: "Out of the shell", line: "Hatch a Tuffie.", has: (s) => Boolean(s.account) },
  { id: "cinema", name: "Front row", line: "Watch three trailers.", has: (s) => Object.keys(s.claimed).filter((k) => k.startsWith("watch:")).length >= 3 },
  { id: "gem1", name: "Sharp eyes", line: "Find a hidden gem.", has: (s) => s.gems.length > 0 },
  { id: "gems", name: "The whole mark", line: "Find all six gems.", has: (s) => s.gems.length >= trailGames.length },
  { id: "week", name: "Regular", line: "Come by seven days in a row.", has: (s) => s.streak.best >= 7 },
  { id: "rain", name: "Rainmaker", line: "Catch 40 drops in one round.", has: (s) => s.best >= 40 },
  { id: "dressed", name: "Overdressed", line: "Wear three things at once.", has: (s) => Object.values(s.wear).filter(Boolean).length >= 3 },
  { id: "crowned", name: "Royalty", line: "Reach the crown.", has: (_, stage) => stage === "crowned" },
]
