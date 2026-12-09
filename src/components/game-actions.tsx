"use client"

import { entries, roadmapSeed } from "@/data/catalog"
import { prettyDate } from "@/lib/dates"
import { toggleLike, toggleWishlist, useFan, visit } from "@/lib/fan"
import { useEffect, useState } from "react"

const titleOf = (id: string) => entries.find((e) => e.id === id)?.title ?? id

/**
 * Wishlist and like, saved in this browser. Both feed your Tuffie the first time,
 * and the line under the buttons says what happened.
 */
export function GameActions({ id, repo }: { id: string; repo?: string | null }) {
  const fan = useFan()
  const [note, setNote] = useState("")
  const title = titleOf(id)
  const wished = fan.wishlist.includes(id)
  const liked = fan.likes.includes(id)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className={wished ? "btn btn-solid" : "btn"}
        aria-pressed={wished}
        onClick={() => {
          toggleWishlist(id, title)
          setNote(wished ? `${title} is off your wishlist.` : `${title} is on your wishlist. Your Tuffie felt that.`)
        }}
      >
        <Gem on={wished} /> {wished ? "Wishlisted" : "Wishlist"}
      </button>
      <button
        type="button"
        className="btn"
        aria-pressed={liked}
        onClick={() => {
          toggleLike(id, title)
          setNote(liked ? "Like removed." : `You like ${title}.`)
        }}
      >
        <span aria-hidden className={liked ? "text-[var(--blood)]" : ""}>
          {liked ? "♥" : "♡"}
        </span>{" "}
        {liked ? "Liked" : "Like"}
      </button>
      {repo ? (
        <a className="btn" href={repo} target="_blank" rel="noreferrer">
          Source ↗
        </a>
      ) : null}
      <p className="w-full min-h-[1.5em] text-sm text-muted" aria-live="polite">
        {note}
      </p>
    </div>
  )
}

function Gem({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className="inline-block size-2 rotate-45 border border-current transition-colors"
      style={{ background: on ? "currentColor" : "transparent" }}
    />
  )
}

/** Counts a visit to these games (once a day each) toward the Tuffie. */
export function VisitTracker({ ids }: { ids: string[] }) {
  const key = ids.join(",")
  useEffect(() => {
    key.split(",").forEach((id) => visit(id, titleOf(id)))
  }, [key])
  return null
}

/** The dated roadmap rows for these games, newest first. */
export function RoadmapRows({ gameIds, accent }: { gameIds: string[]; accent?: string }) {
  const rows = roadmapSeed.filter((row) => gameIds.includes(row.gameId))
  if (rows.length === 0) return null
  return (
    <ol className="border-l border-[var(--line)]">
      {rows.map((row) => (
        <li key={row.id} className="relative grid gap-1 py-4 pl-8 md:grid-cols-[9rem_1fr] md:gap-6">
          <span className="absolute top-6 -left-[5px] size-2.5 rotate-45" style={{ background: accent ?? "var(--gold)" }} aria-hidden />
          <span className="kicker pt-1">{prettyDate(row.date)}</span>
          <span>
            <span className="display block text-xl">{row.title}</span>
            <span className="mt-1 block text-muted">{row.detail}</span>
            {row.next ? <span className="mt-2 block text-sm text-dim">Next: {row.next}</span> : null}
          </span>
        </li>
      ))}
    </ol>
  )
}
