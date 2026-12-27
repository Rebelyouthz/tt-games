"use client"

import { trailGames } from "@/data/tuffie"
import { findGem, useFan } from "@/lib/fan"
import { useState } from "react"

/** One red gem from the TT mark, left lying on a game's page. Picking it up counts in the den. */
export function HiddenGem({ game, className }: { game: string; className?: string }) {
  const fan = useFan()
  const [taken, setTaken] = useState(false)
  const g = trailGames.find((t) => t.id === game)
  if (!g || (fan.gems.includes(game) && !taken)) return null
  return (
    <button
      type="button"
      className={`gem ${className ?? ""}`}
      data-taken={taken || undefined}
      aria-label="A red gem. Pick it up."
      onClick={() => {
        if (taken) return
        setTaken(true)
        findGem(game, g.title)
      }}
      onAnimationEnd={(e) => e.animationName === "gem-taken" && setTaken(false)}
    >
      <svg viewBox="0 0 24 30" aria-hidden>
        <path d="M12 1 L22 15 L12 29 L2 15Z" fill="oklch(0.55 0.21 27)" stroke="oklch(0.84 0.11 80)" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 4 L6 15 H12Z" fill="white" opacity="0.55" />
      </svg>
    </button>
  )
}
