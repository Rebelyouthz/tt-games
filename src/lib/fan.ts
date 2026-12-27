"use client"

/**
 * The visitor's side of the site: their account, their Tuffie, what they follow and what they
 * have read. One small external store (useSyncExternalStore) saved to localStorage and kept in
 * step across tabs. When someone signs in, src/lib/studio.ts keeps a copy of the same state.
 */

import { dishes, errands, keepsakes, needs, owns, rooms, trips, wardrobe, type Need, type Slot } from "@/data/tuffie"
import { useSyncExternalStore } from "react"

export type TuffieColor = "gold" | "blood" | "water" | "moss" | "ember"
export type Stage = "egg" | "spark" | "drip" | "molten" | "crowned"

export type Reward = { at: number; xp: number; text: string }

export type FanState = {
  v: 1
  account: { name: string; tuffie: string; color: TuffieColor; since: number } | null
  /** Warmth gathered by the egg; it keeps counting before the account exists. */
  xp: number
  wishlist: string[]
  likes: string[]
  /** One-off and daily rewards already given, keyed by action. */
  claimed: Record<string, string>
  letters: string[]
  log: Reward[]
  /** What the den shop takes. Earned together with xp, so it never costs growth. */
  sparks: number
  /** The four needs as they were at `at`; careNow() works out where they are since. */
  care: Record<Need, number> & { at: number; asleep: boolean }
  owned: string[]
  wear: Partial<Record<Slot, string>>
  room: string
  /** Hidden gems found, by game. */
  gems: string[]
  streak: { days: number; best: number; last: string }
  day: { date: string; counts: Record<string, number>; pages: string[] }
  /** Most drops caught in one round of Gold Rain. */
  best: number
  /** Out on a trip to a game, until `until`. */
  away: { game: string; trip: string; until: number } | null
  /** What it has carried home. */
  keeps: string[]
  /** Everything it has ever done, by kind: this is where its temper comes from. */
  life: Record<string, number>
}

const KEY = "tt-fan-v1"
const empty: FanState = {
  v: 1, account: null, xp: 0, wishlist: [], likes: [], claimed: {}, letters: [], log: [],
  sparks: 0,
  care: { food: 70, joy: 70, shine: 55, rest: 80, at: 0, asleep: false },
  owned: [],
  wear: {},
  room: "forge",
  gems: [],
  streak: { days: 0, best: 0, last: "" },
  day: { date: "", counts: {}, pages: [] },
  best: 0,
  away: null,
  keeps: [],
  life: {},
}

export const stages: { id: Stage; name: string; at: number; line: string }[] = [
  { id: "egg", name: "Egg", at: 0, line: "Warm in the forge. It grows while you follow the games." },
  { id: "spark", name: "Spark", at: 40, line: "Fresh out of the shell, still glowing." },
  { id: "drip", name: "Drip", at: 140, line: "Heavy enough to leave a trail of gold behind it." },
  { id: "molten", name: "Molten", at: 360, line: "Runs hot. Embers rise off it when it is happy." },
  { id: "crowned", name: "Crowned", at: 800, line: "Wears the gems of the TT mark. Studio royalty." },
]

export const colors: { id: TuffieColor; name: string }[] = [
  { id: "gold", name: "Gold" },
  { id: "blood", name: "Blood" },
  { id: "ember", name: "Ember" },
  { id: "water", name: "Water" },
  { id: "moss", name: "Moss" },
]

/** How a Tuffie grows. Shown on its page, so the rules are never hidden. */
export const rules = [
  { id: "wish", text: "Wishlist a game", xp: 25, how: "once per game" },
  { id: "like", text: "Like a game", xp: 10, how: "once per game" },
  { id: "watch", text: "Watch a trailer or film", xp: 15, how: "once per film" },
  { id: "visit", text: "Visit a game page", xp: 5, how: "each game, once a day" },
  { id: "letter", text: "Read a studio letter", xp: 8, how: "once per letter" },
  { id: "gem", text: "Find a hidden gem", xp: 30, how: "one on every game page" },
  { id: "app", text: "Look in on an app", xp: 10, how: "once per app" },
  { id: "trip", text: "Send it out on a trip", xp: 6, how: "up to 32 for a whole night" },
  { id: "feed", text: "Feed your Tuffie", xp: 12, how: "once a day" },
  { id: "polish", text: "Polish it until it shines", xp: 8, how: "once a day" },
  { id: "rain", text: "Play Gold Rain", xp: 1, how: "per two drops, up to 60 a day" },
  { id: "pet", text: "Pet your Tuffie", xp: 2, how: "up to five times a day" },
] as const

/* ───────────── store ───────────── */

let state: FanState = empty
let loaded = false
const listeners = new Set<() => void>()
const rewardListeners = new Set<(r: Reward) => void>()

function load() {
  if (loaded || typeof window === "undefined") return
  loaded = true
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FanState>
      if (parsed.v === 1) state = { ...empty, ...parsed }
    }
  } catch {
    /* a fresh start is fine */
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return
    try {
      state = e.newValue ? { ...empty, ...(JSON.parse(e.newValue) as FanState) } : empty
      listeners.forEach((fn) => fn())
    } catch {}
  })
}

function commit(next: FanState) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((fn) => fn())
}

function subscribe(fn: () => void) {
  load()
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

function snapshot() {
  load()
  return state
}

export function useFan() {
  return useSyncExternalStore(subscribe, snapshot, () => empty)
}

export function onReward(fn: (r: Reward) => void) {
  rewardListeners.add(fn)
  return () => {
    rewardListeners.delete(fn)
  }
}

/* ───────────── derived ───────────── */

export const today = () => new Date().toISOString().slice(0, 10)

export function stageOf(s: FanState) {
  if (!s.account) return { stage: stages[0], next: stages[1], progress: Math.min(1, s.xp / stages[1].at) }
  let i = 0
  while (i + 1 < stages.length && s.xp >= stages[i + 1].at) i++
  const stage = stages[i]
  const next = stages[i + 1] ?? null
  const progress = next ? (s.xp - stage.at) / (next.at - stage.at) : 1
  return { stage, next, progress }
}

/** Where the needs are at `now`: they run down on their own, and rest comes back asleep. */
export function careNow(s: FanState, now: number) {
  const { care } = s
  // Out there it looks after itself.
  if (s.away) return { ...care }
  const hours = care.at ? Math.max(0, (now - care.at) / 36e5) : 0
  const out = { ...care }
  for (const n of needs) {
    const rate = 100 / n.lasts
    const change = care.asleep ? (n.id === "rest" ? 50 : -rate / 3) : -rate
    out[n.id] = Math.max(0, Math.min(100, care[n.id] + change * hours))
  }
  return out
}

export type Mood = "idle" | "happy" | "sleep" | "sad"
export function moodOf(care: FanState["care"]): Mood {
  if (care.asleep) return "sleep"
  return needs.some((n) => care[n.id] < 20) ? "sad" : "idle"
}

/** The clock for things that drift. Moves twice a minute, so a page left open stays true. */
let clockAt = 0
const clockListeners = new Set<() => void>()
let clockTimer = 0
export function useClock() {
  return useSyncExternalStore(
    (fn) => {
      clockListeners.add(fn)
      if (!clockTimer) clockTimer = window.setInterval(tick, 30_000)
      return () => {
        clockListeners.delete(fn)
        if (clockListeners.size) return
        window.clearInterval(clockTimer)
        clockTimer = 0
      }
    },
    () => (clockAt ||= Date.now()),
    () => 0,
  )
}
function tick() {
  clockAt = Date.now()
  clockListeners.forEach((fn) => fn())
}

/* ───────────── actions ───────────── */

/** Add xp and sparks, write it in the log and let the corner Tuffie jump. */
function pay(xp: number, text: string, claimed = state.claimed) {
  const reward = { at: Date.now(), xp, text }
  commit({ ...state, xp: state.xp + xp, sparks: state.sparks + xp, claimed, log: [reward, ...state.log].slice(0, 14) })
  rewardListeners.forEach((fn) => fn(reward))
}

/** Give xp once for `key` (or once per day when `daily`). Returns whether it was given. */
function award(key: string, xp: number, text: string, opts: { daily?: boolean; limit?: number } = {}) {
  load()
  const day = today()
  const claimed = { ...state.claimed }
  if (opts.limit) {
    const k = `${key}:${day}`
    const n = Number(claimed[k] ?? 0)
    if (n >= opts.limit) return false
    claimed[k] = String(n + 1)
  } else if (opts.daily) {
    if (claimed[key] === day) return false
    claimed[key] = day
  } else {
    if (claimed[key]) return false
    claimed[key] = day
  }
  pay(xp, text, claimed)
  return true
}

export function hatch(name: string, tuffie: string, color: TuffieColor) {
  load()
  commit({ ...state, care: { ...empty.care, at: Date.now() }, account: { name: name.trim().slice(0, 32), tuffie: tuffie.trim().slice(0, 24) || "Tuffie", color, since: Date.now() } })
  award("hatch", 40, `${tuffie.trim() || "Tuffie"} hatched`)
  checkIn()
}

export function recolor(color: TuffieColor) {
  load()
  if (state.account) commit({ ...state, account: { ...state.account, color } })
}

export function signOut() {
  load()
  commit(empty)
}

export function toggleWishlist(id: string, title: string) {
  load()
  const on = state.wishlist.includes(id)
  commit({ ...state, wishlist: on ? state.wishlist.filter((x) => x !== id) : [...state.wishlist, id] })
  if (!on) award(`wish:${id}`, 25, `Wishlisted ${title}`)
}

export function toggleLike(id: string, title: string) {
  load()
  const on = state.likes.includes(id)
  commit({ ...state, likes: on ? state.likes.filter((x) => x !== id) : [...state.likes, id] })
  if (!on) award(`like:${id}`, 10, `Liked ${title}`)
}

export function visit(id: string, title: string) {
  award(`visit:${id}`, 5, `Visited ${title}`, { daily: true })
  fresh()
  // The Waterdrop page counts a visit for every edition on it, but it is one page.
  const page = location.pathname
  if (!state.day.pages.includes(page)) {
    commit({ ...state, day: { ...state.day, pages: [...state.day.pages, page] } })
    count("pages")
  }
}
export function watched(id: string, title: string) {
  award(`watch:${id}`, 15, `Watched ${title}`)
  count("watch")
}

/* ───────────── days: the run of visits and the three errands ───────────── */

/** Start a clean page for today, and drop yesterday's counters. */
function fresh() {
  load()
  const date = today()
  if (state.day.date === date) return
  const claimed = Object.fromEntries(Object.entries(state.claimed).filter(([k]) => !/:\d{4}-\d\d-\d\d$/.test(k)))
  commit({ ...state, claimed, day: { date, counts: {}, pages: [] } })
}

/** Count towards today's errands and pay the ones that are done. */
function count(id: string, n = 1) {
  fresh()
  const was = state.day.counts[id] ?? 0
  commit({ ...state, day: { ...state.day, counts: { ...state.day.counts, [id]: was + n } }, life: id === "catch" ? state.life : { ...state.life, [id]: (state.life[id] ?? 0) + n } })
  if (!state.account) return
  const e = errands(state.day.date).find((x) => x.id === id)
  if (e && was < e.need && was + n >= e.need) pay(e.pay, `Errand done: ${e.text.toLowerCase()}`)
}

/** Once per visit: keeps the run of days going. A missed day starts it over; the best is kept. */
export function checkIn() {
  fresh()
  const { streak } = state
  const date = today()
  if (!state.account || streak.last === date) return
  const days = streak.last === new Date(Date.now() - 864e5).toISOString().slice(0, 10) ? streak.days + 1 : 1
  commit({ ...state, streak: { days, best: Math.max(streak.best, days), last: date } })
  if (days > 1) pay(Math.min(5 + days, 20), `Day ${days} in a row`)
}

/* ───────────── care ───────────── */

function tend(change: Partial<Record<Need, number>>, asleep = false) {
  load()
  const care = careNow(state, Date.now())
  for (const n of needs) care[n.id] = Math.max(0, Math.min(100, care[n.id] + (change[n.id] ?? 0)))
  commit({ ...state, care: { ...care, at: Date.now(), asleep } })
  tick()
}

/** Returns what went wrong, or null. */
export function feed(id: string) {
  load()
  const dish = dishes.find((d) => d.id === id)
  if (!dish) return "That is not on the menu."
  if (careNow(state, Date.now()).food > 94) return "Full to the brim. Try again later."
  if (state.sparks < dish.price) return `That takes ${dish.price} sparks.`
  if (dish.price) commit({ ...state, sparks: state.sparks - dish.price })
  tend({ food: dish.food, joy: dish.joy })
  award("feed", 12, "Fed your Tuffie", { daily: true })
  count("feed")
  return null
}
export function pet() {
  tend({ joy: 4 })
  count("pet")
  return award("pet", 2, "Petted your Tuffie", { limit: 5 })
}
/** One rub of the cloth. Returns true on the one that finishes the job. */
export function polish(amount: number) {
  load()
  const before = careNow(state, Date.now()).shine
  if (before > 96) return false
  tend({ shine: amount })
  if (before + amount < 100) return false
  award("polish", 8, "Polished until it shone", { daily: true })
  count("polish")
  return true
}
export function sleep(on: boolean) {
  tend({}, on)
}

/** A finished round of Gold Rain. Pays half a point per drop, sixty a day at most. */
export function rained(caught: number) {
  fresh()
  const record = caught > state.best
  if (record) commit({ ...state, best: caught })
  tend({ joy: 18 + Math.min(40, caught), rest: -6, shine: -8 })
  const used = state.day.counts.rainpay ?? 0
  const xp = Math.min(60 - used, Math.floor(caught / 2))
  if (xp > 0) {
    commit({ ...state, day: { ...state.day, counts: { ...state.day.counts, rainpay: used + xp } } })
    pay(xp, `Caught ${caught} drops in Gold Rain`)
  }
  count("catch", caught)
  count("play")
  return { record, xp: Math.max(0, xp) }
}

/* ───────────── trips ───────────── */

export function sendOff(game: string, trip: string) {
  load()
  const t = trips.find((x) => x.id === trip)
  if (!t || !state.account || state.away) return
  const now = Date.now()
  commit({ ...state, care: { ...careNow(state, now), at: now, asleep: false }, away: { game, trip, until: now + t.minutes * 60_000 } })
  tick()
  count("trip")
}
/** Opens the door when it is back. Returns what it brought, or null while it is still out. */
export function welcome() {
  load()
  const { away } = state
  const t = trips.find((x) => x.id === away?.trip)
  if (!away || !t || Date.now() < away.until) return null
  const left = keepsakes.filter((k) => k.game === away.game && !state.keeps.includes(k.id))
  const found = t.brings ? (left[(state.life.trip ?? 0) % Math.max(1, left.length)] ?? null) : null
  commit({ ...state, away: null, keeps: found ? [...state.keeps, found.id] : state.keeps })
  // Happy, tired, dusty and hungry, the longer the more.
  const wear = Math.min(45, 10 + t.minutes / 12)
  tend({ joy: 45, rest: -wear, shine: -wear, food: -wear })
  // Everything from this game is already on the shelf: it comes home with extra sparks.
  const extra = t.brings && !found ? 10 : 0
  pay(t.xp + extra, "Came home from a trip")
  return { game: away.game, found, xp: t.xp + extra, n: state.life.trip ?? 0 }
}
export type Homecoming = NonNullable<ReturnType<typeof welcome>>
/** It changed its mind at the garden gate. Nothing lost, nothing found. */
export function callBack() {
  load()
  if (state.away) commit({ ...state, care: { ...state.care, at: Date.now() }, away: null })
}

/** A look at one of the studio's apps. */
export function lookedAt(app: string, title: string) {
  award(`app:${app}`, 10, `Looked in on ${title}`)
  count("app")
}

/* ───────────── things ───────────── */

export function buy(id: string) {
  load()
  const thing = wardrobe.find((w) => w.id === id) ?? rooms.find((r) => r.id === id)
  if (!thing?.price || state.owned.includes(id) || state.sparks < thing.price) return false
  commit({ ...state, sparks: state.sparks - thing.price, owned: [...state.owned, id] })
  return true
}
export function putOn(id: string) {
  load()
  const w = wardrobe.find((x) => x.id === id)
  if (!w || !owns(state, w)) return
  commit({ ...state, wear: { ...state.wear, [w.slot]: state.wear[w.slot] === id ? undefined : id } })
}
export function moveTo(id: string) {
  load()
  const room = rooms.find((r) => r.id === id)
  if (room && (!room.price || state.owned.includes(id))) commit({ ...state, room: id })
}
export function findGem(game: string, title: string) {
  load()
  if (state.gems.includes(game)) return
  commit({ ...state, gems: [...state.gems, game] })
  award(`gem:${game}`, 30, `Found the gem in ${title}`)
}

/* ───────────── the copy that follows an account ───────────── */

export const exportFan = () => {
  load()
  return state
}
export const onFan = subscribe

/** Bring in the copy an account has: whoever grew further leads, and nothing found is lost. */
export function adopt(other: unknown) {
  load()
  const o = other as FanState | null
  if (!o || o.v !== 1 || typeof o.xp !== "number") return
  const theirs = { ...empty, ...o }
  const [lead, rest] = theirs.account && (!state.account || theirs.xp >= state.xp) ? [theirs, state] : [state, theirs]
  const both = (k: "wishlist" | "likes" | "letters" | "owned" | "gems" | "keeps") => [...new Set([...lead[k], ...rest[k]])]
  commit({
    ...lead,
    account: lead.account ?? rest.account,
    wishlist: both("wishlist"),
    likes: both("likes"),
    letters: both("letters"),
    owned: both("owned"),
    gems: both("gems"),
    keeps: both("keeps"),
    life: Object.fromEntries([...new Set([...Object.keys(lead.life), ...Object.keys(rest.life)])].map((k) => [k, Math.max(lead.life[k] ?? 0, rest.life[k] ?? 0)])),
    claimed: { ...rest.claimed, ...lead.claimed },
    best: Math.max(lead.best, rest.best),
    streak: lead.streak.last >= rest.streak.last ? { ...lead.streak, best: Math.max(lead.streak.best, rest.streak.best) } : rest.streak,
  })
}

export function readLetter(id: string, title: string) {
  load()
  if (!state.letters.includes(id)) commit({ ...state, letters: [...state.letters, id] })
  award(`letter:${id}`, 8, `Read “${title}”`)
}
