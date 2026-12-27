"use client"

/**
 * The studio's server: one Supabase project, reached only when its two public settings exist
 * (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_KEY). It signs people in, keeps a copy of
 * their Tuffie, holds the wall and counts visits. Who may do what is decided by the database
 * (supabase/schema.sql), never here. Without a project everything stays in the browser.
 */

import { adopt, exportFan, onFan } from "@/lib/fan"
import type { SupabaseClient } from "@supabase/supabase-js"
import { useSyncExternalStore } from "react"

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL
const KEY_ = process.env.NEXT_PUBLIC_SUPABASE_KEY
export const connected = Boolean(URL_ && KEY_)

export type Provider = "google" | "apple"
/** Which buttons work, e.g. "google,apple". Each needs its own set-up in Supabase first. */
export const providers = (process.env.NEXT_PUBLIC_AUTH_PROVIDERS ?? "google").split(",").map((p) => p.trim()) as Provider[]

let client: Promise<SupabaseClient> | null = null
export const studio = () => (client ??= import("@supabase/supabase-js").then((m) => m.createClient(URL_!, KEY_!, { auth: { flowType: "pkce" } })))

/* ───────────── who is here ───────────── */

type Session = { ready: boolean; email: string | null; owner: boolean }
const nobody: Session = { ready: !connected, email: null, owner: false }
let session = nobody
let started = false
const listeners = new Set<() => void>()

function set(next: Session) {
  session = next
  listeners.forEach((fn) => fn())
}

async function arrive() {
  const db = await studio()
  const { data } = await db.auth.getSession()
  const user = data.session?.user
  if (!user) {
    syncing = null
    return set({ ready: true, email: null, owner: false })
  }
  if (syncing !== user.id) {
    syncing = user.id
    const mine = await db.from("profiles").select("fan").maybeSingle()
    if (mine.error) syncing = null
    else {
      adopt(mine.data?.fan)
      saveSoon()
    }
  }
  const owner = await db.rpc("is_owner")
  set({ ready: true, email: user.email ?? "Signed in", owner: owner.data === true })
}

export function start() {
  if (started || typeof window === "undefined" || !connected) return
  started = true
  // The client must not be called again inside its own callback, so the work waits a tick.
  void studio().then((db) => db.auth.onAuthStateChange(() => window.setTimeout(arrive, 0)))
  onFan(saveSoon)
  document.addEventListener("visibilitychange", () => document.hidden && void save())
}

export function useStudio() {
  return useSyncExternalStore(
    (fn) => {
      start()
      listeners.add(fn)
      return () => void listeners.delete(fn)
    },
    () => session,
    () => nobody,
  )
}
export const onSession = (fn: () => void) => {
  start()
  listeners.add(fn)
}
export const signedIn = () => session.email

const back = () => location.href.split("#")[0].split("?")[0]

export async function signInWith(provider: Provider) {
  const db = await studio()
  const { error } = await db.auth.signInWithOAuth({ provider, options: { redirectTo: back() } })
  return error?.message ?? null
}
export async function sendLink(email: string) {
  const db = await studio()
  const { error } = await db.auth.signInWithOtp({ email, options: { emailRedirectTo: back() } })
  return error?.message ?? null
}
export async function leave() {
  if (!connected || !session.email) return
  await save()
  syncing = null
  const db = await studio()
  await db.auth.signOut()
}

/** Deletes the account and everything on the server that belongs to it. */
export async function forgetMe() {
  const db = await studio()
  window.clearTimeout(timer)
  syncing = null
  const { error } = await db.rpc("forget_me")
  if (error) return error.message
  await db.auth.signOut({ scope: "local" })
  return null
}
/** Everything this browser keeps for the site, except how it likes its sound and motion. */
export function clearBrowser() {
  for (const key of Object.keys(localStorage)) if (/^tt-(fan|mail|wall|access|been)/.test(key)) localStorage.removeItem(key)
}

/* ───────────── the Tuffie's copy ───────────── */

let syncing: string | null = null
let timer = 0
let saved: unknown = null

function saveSoon() {
  if (!syncing) return
  window.clearTimeout(timer)
  timer = window.setTimeout(save, 2500)
}
async function save() {
  window.clearTimeout(timer)
  const fan = exportFan()
  if (!syncing || saved === fan) return
  const db = await studio()
  const { error } = await db.from("profiles").upsert({ user_id: syncing, fan })
  if (!error) saved = fan
}

/* ───────────── visits: a tally, not a trail ───────────── */

/**
 * One count per browser session. The browser only remembers that it has been here; nothing that
 * could tell two visitors apart is ever made or sent.
 */
export async function countVisit() {
  if (!connected) return
  try {
    if (sessionStorage.getItem("tt-counted")) return
    sessionStorage.setItem("tt-counted", "1")
    const first = !localStorage.getItem("tt-been-here")
    localStorage.setItem("tt-been-here", "1")
    const db = await studio()
    await db.rpc("count_visit", { first })
  } catch {
    /* a visit that is not counted is no loss */
  }
}

export type Numbers = {
  visits: number
  people: number
  today: number
  joined: number
  joined_week: number
  notes: number
  waiting: number
  letters: number
  days: { day: string; visits: number; people: number; joined: number }[]
}
export async function numbers() {
  const db = await studio()
  const { data, error } = await db.rpc("studio_numbers")
  if (error) throw error
  return data as Numbers
}
