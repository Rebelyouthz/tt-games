"use client"

/**
 * Letters to the studio and its replies: one private conversation per account. While the studio
 * server is not open, what is written waits in this browser and is sent when its writer says so.
 */

import { connected, onSession, signedIn, studio } from "@/lib/studio"
import { useSyncExternalStore } from "react"

export type Mail = { id: string; fan_id?: string; from_studio: boolean; tuffie: string; about: string; body: string; created_at: string }
type State = { ready: boolean; mail: Mail[]; waiting: Mail[]; seen: string }

const WAITING = "tt-mail-v1"
const SEEN = "tt-mail-seen"
const empty: State = { ready: false, mail: [], waiting: [], seen: "" }
let state = empty
let started = false
const listeners = new Set<() => void>()
function set(next: Partial<State>) {
  state = { ...state, ...next }
  listeners.forEach((fn) => fn())
}

const columns = "id, fan_id, from_studio, tuffie, about, body, created_at"
async function refresh() {
  if (!signedIn()) return set({ mail: [], ready: true })
  const db = await studio()
  // The owner's own view of every conversation is on the desk; this is only what is addressed to me.
  const { data: me } = await db.auth.getUser()
  if (!me.user) return
  const { data } = await db.from("messages").select(columns).eq("fan_id", me.user.id).order("created_at").limit(200)
  set({ mail: (data as Mail[] | null) ?? [], ready: true })
}

function start() {
  if (started || typeof window === "undefined") return
  started = true
  try {
    state = { ...empty, ready: !connected, waiting: JSON.parse(localStorage.getItem(WAITING) ?? "[]"), seen: localStorage.getItem(SEEN) ?? "" }
  } catch {
    state = { ...empty, ready: !connected }
  }
  if (connected) onSession(refresh)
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
export const useMail = () => useSyncExternalStore(subscribe, snapshot, () => empty)
export const unreadMail = (s: State) => s.mail.filter((m) => m.from_studio && m.created_at > s.seen).length

export function seenMail() {
  const last = state.mail.at(-1)?.created_at
  if (!last || last <= state.seen) return
  try {
    localStorage.setItem(SEEN, last)
  } catch {}
  set({ seen: last })
}

function keep(waiting: Mail[]) {
  try {
    localStorage.setItem(WAITING, JSON.stringify(waiting))
  } catch {
    return "This browser does not let the site save anything."
  }
  set({ waiting })
  return null
}
const plain = (e: { code?: string; message: string }) =>
  e.message.includes("slow down") ? "Five letters an hour is the limit. The studio reads slowly, but it reads." : e.code === "23514" ? "Between two and 2,000 characters." : "It did not go through. Try again in a moment."

/** Sends it, or keeps it here until there is somewhere to send it. Answers with what went wrong, if anything did. */
export async function write(letter: Pick<Mail, "tuffie" | "about" | "body">): Promise<string | null> {
  if (!connected) return keep([...state.waiting, { ...letter, id: crypto.randomUUID(), from_studio: false, created_at: new Date().toISOString() }].slice(-20))
  const db = await studio()
  const { data, error } = await db.from("messages").insert(letter).select(columns).single()
  if (error) return plain(error)
  set({ mail: [...state.mail, data as Mail] })
  return null
}
export async function takeBack(id: string) {
  if (state.waiting.some((m) => m.id === id)) return keep(state.waiting.filter((m) => m.id !== id))
  const db = await studio()
  const { error } = await db.from("messages").delete().eq("id", id)
  if (error) return plain(error)
  set({ mail: state.mail.filter((m) => m.id !== id) })
  return null
}
export async function sendWaiting() {
  for (const m of [...state.waiting]) {
    const problem = await write({ tuffie: m.tuffie, about: m.about, body: m.body })
    if (problem) return problem
    keep(state.waiting.filter((x) => x.id !== m.id))
  }
  return null
}

/* ───────────── the studio's side ───────────── */

export async function everyLetter() {
  const db = await studio()
  const { data, error } = await db.from("messages").select(columns).order("created_at", { ascending: false }).limit(300)
  if (error) throw error
  return (data as Mail[]).reverse()
}
export async function reply(fan_id: string, body: string): Promise<Mail | string> {
  const db = await studio()
  const { data, error } = await db.from("messages").insert({ fan_id, from_studio: true, tuffie: "TT Games", body }).select(columns).single()
  return error ? plain(error) : (data as Mail)
}
