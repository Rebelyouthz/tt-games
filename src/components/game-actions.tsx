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

/** The calls to action in a game's hero: play if there is a build, wishlist always. */
export function HeroActions({ id, play, more = { href: "#features", label: "See it in action" } }: { id: string; play?: { href: string; label: string }; more?: { href: string; label: string } }) {
  const fan = useFan()
  const title = titleOf(id)
  const wished = fan.wishlist.includes(id)
  return (
    <div className="mt-9 flex flex-wrap items-center gap-3">
      {play ? (
        <a className="btn btn-solid" href={play.href} target="_blank" rel="noreferrer" data-cursor="Play">
          ▶ {play.label}
        </a>
      ) : null}
      <button type="button" className={play ? "btn bg-black/30 backdrop-blur" : "btn btn-solid"} aria-pressed={wished} onClick={() => toggleWishlist(id, title)}>
        <Gem on={wished} /> {wished ? "Wishlisted" : "Wishlist"}
      </button>
      <a className="btn bg-black/30 backdrop-blur" href={more.href}>
        {more.label} <span aria-hidden>↓</span>
      </a>
    </div>
  )
}

/**
 * A slim bar that rises from the bottom once the hero has scrolled away, so the next step
 * (play, wishlist) is always one tap from wherever the visitor is reading.
 */
export function StickyCta({ id, play }: { id: string; play?: { href: string; label: string } }) {
  const fan = useFan()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const hero = document.querySelector("[data-hero]")
    const foot = document.querySelector("footer")
    if (!hero) return
    let pastHero = false
    let atFoot = false
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0
        if (e.target === foot) atFoot = e.isIntersecting
      }
      setShown(pastHero && !atFoot)
    })
    io.observe(hero)
    if (foot) io.observe(foot)
    return () => io.disconnect()
  }, [])
  const title = titleOf(id)
  const wished = fan.wishlist.includes(id)
  return (
    <div className="sticky-cta" data-shown={shown} inert={!shown}>
      <p className="min-w-0 truncate font-[family-name:var(--font-display)] text-lg">{title}</p>
      <div className="flex shrink-0 gap-2">
        {play ? (
          <a className="btn btn-solid min-h-10 px-4 py-2" href={play.href} target="_blank" rel="noreferrer">
            ▶ Play
          </a>
        ) : null}
        <button type="button" className={play ? "btn min-h-10 px-4 py-2" : "btn btn-solid min-h-10 px-4 py-2"} aria-pressed={wished} onClick={() => toggleWishlist(id, title)}>
          <Gem on={wished} /> {wished ? "Wishlisted" : "Wishlist"}
        </button>
      </div>
    </div>
  )
}
