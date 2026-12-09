"use client"

import { useStudio } from "@/components/studio"
import { mergeRoadmap, prettyDate, type RoadmapRow } from "@/data/catalog"
import Link from "next/link"
import { useEffect, useState } from "react"

/** Wishlist, alpha access and repository link. Wishing needs an account. */
export function EntryActions({ id, repo, back }: { id: string; repo: string | null; back: string }) {
  const { profile, wishlist, root } = useStudio()
  const [note, setNote] = useState("")
  const media = root.desk.media[id] || {}
  const wished = profile?.wishlist.includes(id)
  const alpha = profile?.alpha[id]
  return (
    <div className="flex flex-wrap items-center gap-3">
      {profile ? (
        <button
          type="button"
          className={wished ? "btn btn-solid" : "btn"}
          onClick={() => {
            if (wished) setNote("Already on your list.")
            else {
              wishlist(id)
              setNote("Added to your wishlist.")
            }
          }}
        >
          {wished ? "♥ On your wishlist" : "♡ Wishlist"}
        </button>
      ) : (
        <Link className="btn" href={`/login?next=${encodeURIComponent(back)}`}>
          ♡ Wishlist
        </Link>
      )}
      {alpha && media.build ? (
        <a className="btn btn-solid" href={media.build}>
          Open the alpha <span className="arrow" aria-hidden>→</span>
        </a>
      ) : null}
      {repo ? (
        <a className="btn" href={repo} target="_blank" rel="noreferrer">
          Repository ↗
        </a>
      ) : null}
      <p className="w-full text-sm text-muted" aria-live="polite">
        {note || (!profile ? "Alpha builds open to accounts with Early Access." : alpha && !media.build ? "Early Access is on your account. The build link is not up yet." : "")}
      </p>
    </div>
  )
}

/** Marks the game as visited for the den's quests. */
export function VisitTracker({ ids }: { ids: string[] }) {
  const { visit } = useStudio()
  const key = ids.join(",")
  useEffect(() => {
    key.split(",").forEach((id) => visit(id))
  }, [key, visit])
  return null
}

/** Seed roadmap rows plus anything added from the desk. */
export function RoadmapRows({ gameIds, accent }: { gameIds: string[]; accent?: string }) {
  const { root } = useStudio()
  const rows: RoadmapRow[] = mergeRoadmap(root.desk.roadmap).filter((row) => gameIds.includes(row.gameId))
  if (!rows.length) return null
  return (
    <ol className="relative space-y-0 border-l border-[var(--line)]">
      {rows.map((row) => (
        <li key={row.id} className="relative pb-10 pl-8 last:pb-0">
          <span className="absolute top-1.5 -left-[5px] size-2.5 rounded-full" style={{ background: accent ?? "var(--gold)" }} aria-hidden />
          <p className="flex flex-wrap items-center gap-3">
            <time className="kicker" dateTime={row.date ?? undefined}>
              {prettyDate(row.date)}
            </time>
            <span className={`chip status-${row.status}`}>
              <span className="dot" />
              {row.status}
            </span>
          </p>
          <h3 className="display mt-3 text-2xl">{row.title}</h3>
          <p className="prose-measure mt-2 text-muted">{row.detail}</p>
          <p className="mt-3 text-sm">
            <span className="kicker mr-2 text-dim">Next</span>
            {row.next}
          </p>
        </li>
      ))}
    </ol>
  )
}
