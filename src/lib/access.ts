"use client"

/**
 * The door to the alpha and beta builds. No build address is ever shipped with the site: with a
 * Supabase project connected (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_KEY, tables in
 * supabase/schema.sql) the server hands it only to accounts that were let in. Without one, a
 * request is kept in this browser and the dialog says so.
 */

import type { SupabaseClient } from "@supabase/supabase-js"
import { useSyncExternalStore } from "react"

export type Channel = "alpha" | "beta"
export type Request = { game: string; channel: Channel; status: "saved" | "pending" | "granted" | "declined"; at: string }

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL
const KEY_ = process.env.NEXT_PUBLIC_SUPABASE_KEY
export const connected = Boolean(URL_ && KEY_)

type State = { open: string | null; email: string | null; requests: Request[]; ready: boolean }
const LOCAL = "tt-access-v1"
const empty: State = { open: null, email: null, requests: [], ready: false }
let state = empty
let started = false
const listeners = new Set<() => void>()

function set(next: Partial<State>) {
  state = { ...state, ...next }
  listeners.forEach((fn) => fn())
}

let client: Promise<SupabaseClient> | null = null
const supabase = () => (client ??= import("@supabase/supabase-js").then((m) => m.createClient(URL_!, KEY_!)))

async function refresh() {
  const db = await supabase()
  const { data } = await db.auth.getSession()
  const email = data.session?.user.email ?? null
  if (!email) return set({ email: null, requests: [], ready: true })
  const rows = await db.from("access_requests").select("game, channel, status, created_at").order("created_at", { ascending: false })
  set({
    email,
    ready: true,
    requests: (rows.data ?? []).map((r) => ({ game: r.game, channel: r.channel, status: r.status, at: r.created_at })),
  })
}

function start() {
  if (started || typeof window === "undefined") return
  started = true
  if (connected) {
    void supabase().then((db) => db.auth.onAuthStateChange(() => window.setTimeout(refresh, 0)))
    return
  }
  try {
    state = { ...empty, ready: true, requests: JSON.parse(localStorage.getItem(LOCAL) ?? "[]") }
  } catch {
    state = { ...empty, ready: true }
  }
}

const subscribe = (fn: () => void) => {
  start()
  listeners.add(fn)
  return () => void listeners.delete(fn)
}
const snapshot = () => {
  start()
  return state
}

export const useAccess = () => useSyncExternalStore(subscribe, snapshot, () => empty)
export const openDoor = (game: string) => set({ open: game })
export const closeDoor = () => set({ open: null })

/** Sends the sign-in link. Returns an error to show, or null. */
export async function sendLink(email: string) {
  const db = await supabase()
  const { error } = await db.auth.signInWithOtp({ email, options: { emailRedirectTo: location.href.split("#")[0] } })
  return error?.message ?? null
}

export async function ask(game: string, channel: Channel, tuffie: string, note: string) {
  if (!connected) {
    const requests = [{ game, channel, status: "saved" as const, at: new Date().toISOString() }, ...state.requests.filter((r) => r.game !== game || r.channel !== channel)]
    try {
      localStorage.setItem(LOCAL, JSON.stringify(requests))
    } catch {
      return "This browser does not let the site save anything."
    }
    set({ requests })
    return null
  }
  const db = await supabase()
  const { error } = await db.from("access_requests").insert({ game, channel, tuffie, note })
  await refresh()
  return error && error.code !== "23505" ? error.message : null
}

/** The build's address, which the server only gives to a granted account. */
export async function buildUrl(game: string, channel: Channel) {
  const db = await supabase()
  const { data } = await db.from("builds").select("url").eq("game", game).eq("channel", channel).maybeSingle()
  return (data?.url as string | undefined) ?? null
}
