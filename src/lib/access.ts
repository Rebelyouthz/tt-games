"use client"

/**
 * The door to the builds and the apps. Any account may take an app or a demo at once; alpha and
 * beta are asked for. No build address is ever shipped with the site: with a
 * Supabase project connected (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_KEY, tables in
 * supabase/schema.sql) the server hands it only to accounts that may have it. Without one, a
 * request is kept in this browser and the dialog says so.
 */

import { connected, onSession, signedIn, studio } from "@/lib/studio"
import { useSyncExternalStore } from "react"

/** "demo" and "app" are open to every account. */
export type Channel = "alpha" | "beta" | "demo" | "app"
export type Request = { game: string; channel: Channel; status: "saved" | "pending" | "granted" | "declined"; at: string }

type State = { open: string | null; requests: Request[]; ready: boolean }
const LOCAL = "tt-access-v1"
const empty: State = { open: null, requests: [], ready: false }
let state = empty
let started = false
const listeners = new Set<() => void>()

function set(next: Partial<State>) {
  state = { ...state, ...next }
  listeners.forEach((fn) => fn())
}

async function refresh() {
  if (!signedIn()) return set({ requests: [], ready: true })
  const db = await studio()
  const rows = await db.from("access_requests").select("game, channel, status, created_at").order("created_at", { ascending: false })
  set({
    ready: true,
    requests: (rows.data ?? []).map((r) => ({ game: r.game, channel: r.channel, status: r.status, at: r.created_at })),
  })
}

function start() {
  if (started || typeof window === "undefined") return
  started = true
  if (connected) {
    onSession(refresh)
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
  const db = await studio()
  const { error } = await db.from("access_requests").insert({ game, channel, tuffie, note })
  await refresh()
  return error && error.code !== "23505" ? error.message : null
}

/** The address of a build or an app, which the server only gives to an account that may have it. */
export async function buildUrl(game: string, channel: Channel) {
  const db = await studio()
  const { data } = await db.from("builds").select("url").eq("game", game).eq("channel", channel).maybeSingle()
  return (data?.url as string | undefined) ?? null
}

/* ───────────── the studio's side of the door ───────────── */

export type Asked = { id: string; game: string; channel: Channel; tuffie: string; note: string; status: Request["status"]; created_at: string }
export async function asked() {
  const db = await studio()
  const { data, error } = await db.from("access_requests").select("id, game, channel, tuffie, note, status, created_at").order("created_at", { ascending: false }).limit(100)
  if (error) throw error
  return data as Asked[]
}
export async function answer(id: string, status: "granted" | "declined") {
  const db = await studio()
  const { error } = await db.from("access_requests").update({ status }).eq("id", id)
  return error?.message ?? null
}
