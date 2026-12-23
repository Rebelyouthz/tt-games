"use client"

import type { Slot } from "@/data/tuffie"
import type { Stage, TuffieColor } from "@/lib/fan"
import { studio } from "@/lib/studio"

export type Note = {
  id: string
  name: string
  body: string
  game: string
  stage: Stage
  color: TuffieColor
  wear: Partial<Record<Slot, string>>
  up: boolean
  /** What the studio wrote underneath. */
  answer?: string
  created_at: string
}
const columns = "id, name, body, game, stage, color, wear, up, answer, created_at"
export const PAGE = 24

export async function readWall(game: string, before?: string) {
  const db = await studio()
  let q = db.from("wall_notes").select(columns).order("created_at", { ascending: false }).limit(PAGE)
  if (game) q = q.eq("game", game)
  if (before) q = q.lt("created_at", before)
  const { data, error } = await q
  if (error) throw error
  return data as Note[]
}
export async function mine() {
  const db = await studio()
  const { data } = await db.rpc("wall_mine")
  return new Set((data as string[] | null) ?? [])
}

const plain = (e: { code?: string; message: string }) =>
  e.message.includes("slow down") ? "Three notes in ten minutes is plenty. Have a drop of something." : e.code === "23514" ? "Two to 280 characters, and no links on the wall." : "That did not stick. Try again."

export async function pin(note: Pick<Note, "name" | "body" | "game" | "stage" | "color" | "wear">): Promise<Note | string> {
  const db = await studio()
  const { data, error } = await db.from("wall_notes").insert(note).select(columns).single()
  return error ? plain(error) : (data as Note)
}
export async function takeDown(id: string) {
  const db = await studio()
  const { error } = await db.from("wall_notes").delete().eq("id", id)
  return !error
}
export async function report(id: string) {
  const db = await studio()
  const { error } = await db.from("wall_reports").insert({ note_id: id })
  return !error || error.code === "23505"
}
export async function putBack(id: string) {
  const db = await studio()
  const { error } = await db.from("wall_notes").update({ up: true }).eq("id", id)
  return !error
}
export async function answerNote(id: string, answer: string) {
  const db = await studio()
  const { error } = await db.from("wall_notes").update({ answer }).eq("id", id)
  return !error
}
