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
  { id: "trip", text: "Send it out on a trip", need: 1, pay: 12 },
  { id: "app", text: "Look in on an app", href: "/apps", need: 1, pay: 12 },
]
export function errands(day: string): Errand[] {
  let seed = [...day].reduce((n, c) => (n * 33 + c.charCodeAt(0)) >>> 0, 5381)
  const left = [...pool]
  return Array.from({ length: 3 }, () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return left.splice(Math.floor((seed / 2 ** 32) * left.length), 1)[0]
  })
}

/* ───────────── trips: it goes out into a game and comes home with something ───────────── */

export type Trip = { id: string; name: string; line: string; minutes: number; xp: number; brings: boolean }
export const trips: Trip[] = [
  { id: "peek", name: "A quick look", line: "Back before you miss it.", minutes: 20, xp: 6, brings: false },
  { id: "walk", name: "A long walk", line: "Comes home with something in its pocket.", minutes: 180, xp: 16, brings: true },
  { id: "night", name: "All night", line: "Do not wait up.", minutes: 480, xp: 32, brings: true },
]

export type Keepsake = { id: string; game: string; name: string; line: string; art: string }
/** Three from every game. `art` is a shape drawn in a 24 by 24 box. */
export const keepsakes: Keepsake[] = [
  { id: "zp-coupling", game: "zero-point", name: "Warden coupling", line: "Still warm. The Warden did not want to let go of it.", art: "M8 3h8v5h4v8h-4v5H8v-5H4V8h4zM10 10v4h4v-4z" },
  { id: "zp-stone", game: "zero-point", name: "Chip of the circle", line: "It hums if you stand still.", art: "M6 20 4 11l5-7 7 1 4 8-3 7z" },
  { id: "zp-thread", game: "zero-point", name: "Thread of memory", line: "Somebody is still looking for this one.", art: "M4 18c0-9 16 2 16-7S6 4 6 8s12 4 12 9-8 4-14 1z" },
  { id: "as-tooth", game: "abyssal-slime", name: "Saw tooth", line: "The ceiling will not miss it.", art: "M3 19h18L17 5l-3 7-3-9-3 9z" },
  { id: "as-label", game: "abyssal-slime", name: "Lab label", line: "Specimen. Do not feed. Oops.", art: "M4 6h13l4 6-4 6H4zM8 10v1h6v-1zM8 13v1h4v-1z" },
  { id: "as-glow", game: "abyssal-slime", name: "Deep glow", line: "From three kilometres down, where nobody turned a light on.", art: "M12 2c5 6 7 9 7 12a7 7 0 0 1-14 0c0-3 2-6 7-12z" },
  { id: "un-page", game: "unremembered", name: "Torn page", line: "There is a name on it. It has been crossed out twice.", art: "M6 3h9l4 4v11l-3-1-2 3-3-2-3 3-2-3zM9 9v1h7V9zM9 13v1h5v-1z" },
  { id: "un-bolt", game: "unremembered", name: "Crossbow bolt", line: "Pulled out of a door. The door was fine.", art: "M3 21 15 9l-2-2 8-4-4 8-2-2L5 21zM3 17l4 4" },
  { id: "un-ember", game: "unremembered", name: "Ember glass", line: "The kind they pour into swords.", art: "M12 2l6 7-3 13H9L6 9z" },
  { id: "wd-cigar", game: "waterdrop", name: "Half a cigar", line: "He said it was fine to take.", art: "M3 14h14v4H3zM18 14h3v4h-3zM18 11c0-3 3-3 3-6h-2c0 2-3 3-3 6z" },
  { id: "wd-timber", game: "waterdrop", name: "Good timber", line: "A.I.D.A. asked for ten. This is one.", art: "M4 15 15 4l5 5L9 20zM8 14l1 1 6-6-1-1z" },
  { id: "wd-rune", game: "waterdrop", name: "Wet rune", line: "It drips up.", art: "M7 3h10v18H7zM11 7v10h2v-4h2l-2-6z" },
  { id: "hn-invoice", game: "hnt", name: "The invoice", line: "Overdue. The amount is written in red.", art: "M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM8 8v1h8V8zM8 12v1h5v-1z" },
  { id: "hn-ticket", game: "hnt", name: "Pawn ticket", line: "One watch, two rings, somebody's good name.", art: "M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" },
  { id: "hn-shoe", game: "hnt", name: "Lost shoe", line: "Left foot. Its owner left in a hurry.", art: "M3 17V8h5l3 4 8 2c2 0 2 2 2 3v2H3z" },
  { id: "ov-pawn", game: "overlev", name: "Fallen pawn", line: "It rolled off the board and kept going.", art: "M12 3a4 4 0 0 1 2 7l2 7h2v4H6v-4h2l2-7a4 4 0 0 1 2-7z" },
  { id: "ov-map", game: "overlev", name: "Map of Kista", line: "Six zones. Five of them have been crossed out.", art: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 6v9h1V6zM15 8v10h1V8z" },
  { id: "ov-vial", game: "overlev", name: "Vial from the Core", line: "Water, probably.", art: "M9 2h6v3h-1v4l5 9a3 3 0 0 1-3 4H8a3 3 0 0 1-3-4l5-9V5H9z" },
]
/** What it writes home. Picked by how many times it has been out. */
const cards: Record<string, string[]> = {
  "zero-point": ["The stones are bigger than they look. I sat on one.", "A lady with a sword asked if I had seen her daughter. I said I would look.", "It rained rust. I am fine."],
  "abyssal-slime": ["I fell for a while. It was nice.", "The ceiling here is a saw. Who builds that?", "Met somebody shaped like me. They had a gun."],
  unremembered: ["I forgot what I was going to write.", "The coast smells of tar. A man let me hold his shield.", "Everybody here is looking for their own name."],
  waterdrop: ["Everything is wet and everyone is angry.", "Chopped wood for a computer. She said thank you.", "I counted nine of him. Every one had a cigar."],
  hnt: ["A father and a son were fighting. Not each other.", "Somebody sent me a bill.", "The harbour is loud. I kicked a cone."],
  overlev: ["They play chess here, but you have to run.", "Kista at night. Do not take the escalator.", "The King saw me. I bowed."],
}
export const postcard = (game: string, n: number) => cards[game]?.[n % 3] ?? ""

/* ───────────── temper: what it turns into depends on what you do with it ───────────── */

export type Temper = { id: string; from: string[]; name: string; line: string; talk: string[] }
export const tempers: Temper[] = [
  { id: "glutton", from: ["feed"], name: "Glutton", line: "You feed it a lot. It has noticed.", talk: ["Is that a spoon I hear?", "I could eat. I could always eat.", "Second supper is a real thing."] },
  { id: "show-off", from: ["polish"], name: "Show-off", line: "All that polishing went to its head.", talk: ["Look at me. No, from this side.", "I can see the whole room in my belly.", "Careful, fingerprints."] },
  { id: "daredevil", from: ["play"], name: "Daredevil", line: "Too much Gold Rain. It thinks it can fly.", talk: ["Again. Again. Again.", "I was not scared. I was loud.", "Is there a higher place to fall from?"] },
  { id: "wanderer", from: ["trip", "pages", "app"], name: "Wanderer", line: "Always halfway out of the door.", talk: ["What is behind that hill?", "I know a shortcut. It is longer.", "My pockets are full of places."] },
  { id: "softie", from: ["pet"], name: "Softie", line: "You petted it, and now it is like this.", talk: ["Stay a bit.", "Your hand was cold. I fixed it.", "I saved you the warm spot."] },
  { id: "critic", from: ["watch"], name: "Critic", line: "It has seen all the trailers and has opinions.", talk: ["The sound was good. The rest was also good.", "I would have cut that a little earlier.", "I cried at the logo."] },
]
/** Its temper shows once it has done enough of anything. */
export function temperOf(s: FanState) {
  let best: Temper | null = null
  let top = 7
  for (const t of tempers) {
    // A pet is cheap and a long trip is not, so they do not weigh the same.
    const n = t.from.reduce((sum, k) => sum + (s.life[k] ?? 0) * (k === "pet" ? 0.5 : k === "trip" ? 3 : 1), 0)
    if (n > top) {
      top = n
      best = t
    }
  }
  return best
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
  { id: "abroad", name: "Out and about", line: "Bring home a keepsake from every game.", has: (s) => new Set(s.keeps.map((k) => keepsakes.find((x) => x.id === k)?.game)).size >= trailGames.length },
  { id: "keeper", name: "Full shelf", line: "Find all eighteen keepsakes.", has: (s) => s.keeps.length >= keepsakes.length },
  { id: "tools", name: "Handy", line: "Look in on all six apps.", has: (s) => Object.keys(s.claimed).filter((k) => k.startsWith("app:")).length >= 6 },
  { id: "crowned", name: "Royalty", line: "Reach the crown.", has: (_, stage) => stage === "crowned" },
]
