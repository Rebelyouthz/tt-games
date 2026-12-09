"use client"

/**
 * The visitor's side of the site: their account, their Tuffie, what they follow and what they
 * have read. One small external store (useSyncExternalStore) saved to localStorage and kept in
 * step across tabs. Built so a hosted backend can sit behind the same actions later.
 */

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
}

const KEY = "tt-fan-v1"
const empty: FanState = { v: 1, account: null, xp: 0, wishlist: [], likes: [], claimed: {}, letters: [], log: [] }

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
  { id: "feed", text: "Feed your Tuffie", xp: 12, how: "once a day" },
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

const today = () => new Date().toISOString().slice(0, 10)

export function stageOf(s: FanState) {
  if (!s.account) return { stage: stages[0], next: stages[1], progress: Math.min(1, s.xp / stages[1].at) }
  let i = 0
  while (i + 1 < stages.length && s.xp >= stages[i + 1].at) i++
  const stage = stages[i]
  const next = stages[i + 1] ?? null
  const progress = next ? (s.xp - stage.at) / (next.at - stage.at) : 1
  return { stage, next, progress }
}

/* ───────────── actions ───────────── */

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
  const reward = { at: Date.now(), xp, text }
  commit({ ...state, xp: state.xp + xp, claimed, log: [reward, ...state.log].slice(0, 14) })
  rewardListeners.forEach((fn) => fn(reward))
  return true
}

export function hatch(name: string, tuffie: string, color: TuffieColor) {
  load()
  commit({ ...state, account: { name: name.trim().slice(0, 32), tuffie: tuffie.trim().slice(0, 24) || "Tuffie", color, since: Date.now() } })
  award("hatch", 15, `${tuffie.trim() || "Tuffie"} hatched`)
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

export const visit = (id: string, title: string) => award(`visit:${id}`, 5, `Visited ${title}`, { daily: true })
export const watched = (id: string, title: string) => award(`watch:${id}`, 15, `Watched ${title}`)
export const feed = () => award("feed", 12, "Fed your Tuffie", { daily: true })
export const pet = () => award("pet", 2, "Petted your Tuffie", { limit: 5 })

export function readLetter(id: string, title: string) {
  load()
  if (!state.letters.includes(id)) commit({ ...state, letters: [...state.letters, id] })
  award(`letter:${id}`, 8, `Read “${title}”`)
}
