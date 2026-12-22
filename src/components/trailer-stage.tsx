"use client"

import { VideoSources } from "@/components/media"
import type { Pitch } from "@/data/pitch"
import trailers from "@/data/trailers.json"
import { asset } from "@/lib/asset"
import { cn } from "@/lib/cn"
import { watched } from "@/lib/fan"
import { useRef, useState } from "react"

type Trailer = { length: number; chapters: Record<string, number> }
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

/**
 * One trailer per game, with what to look for beside it. Each point is a chapter: pressing it
 * plays the trailer from the moment it is on screen, and it lights up when the film gets there.
 */
export function TrailerStage({ pitch, accent, title }: { pitch: Pitch; accent: string; title: string }) {
  const info = (trailers as Record<string, Trailer>)[pitch.trailer]
  const base = `/media/film/${pitch.trailer}-trailer`
  const video = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(false)
  const [now, setNow] = useState(-1)
  const from = useRef(0)
  const points = pitch.features.map((f) => ({ ...f, at: info?.chapters[f.chapter] ?? 0 })).sort((a, b) => a.at - b.at)

  const play = (at: number) => {
    if (!on) {
      from.current = at
      setOn(true)
      watched(base, `${title}, trailer`)
      return
    }
    const el = video.current
    if (!el) return
    el.currentTime = at
    void el.play()
    el.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }

  return (
    <section id="trailer" className="section scroll-mt-[var(--header-h)]" aria-labelledby="trailer-title" style={{ ["--accent" as string]: accent }}>
      <div className="wrap">
        <p className="kicker" style={{ color: accent }}>
          The trailer
        </p>
        <h2 id="trailer-title" className="title-md mt-5 mb-10 max-w-[26ch] md:mb-14">
          {pitch.hook}
        </h2>
      </div>
      <div className="wrap max-sm:px-0">
        <div className="frame group aspect-video w-full max-sm:border-x-0">
          {on ? (
            <video
              ref={video}
              className="absolute inset-0 h-full w-full bg-black"
              controls
              autoPlay
              playsInline
              poster={asset(`${base}.webp`)}
              aria-label={`${title}, trailer`}
              onLoadedMetadata={(e) => {
                if (from.current) e.currentTarget.currentTime = from.current
              }}
              onTimeUpdate={(e) => {
                const t = e.currentTarget.currentTime + 0.15
                setNow(points.reduce((hit, p, i) => (t >= p.at ? i : hit), -1))
              }}
              onEnded={() => setNow(-1)}
            >
              <VideoSources base={base} />
            </video>
          ) : (
            <button type="button" className="absolute inset-0 block h-full w-full cursor-pointer text-left" data-cursor="Play" onClick={() => play(0)} aria-label={`Play the ${title} trailer, ${clock(info?.length ?? 0)}, with sound`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(`${base}.webp`)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.03]" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid size-16 place-items-center rounded-full border border-[var(--line-strong)] bg-black/45 backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:border-[var(--accent)] sm:size-24 md:size-28">
                  <svg viewBox="0 0 24 24" className="ml-1 size-6 fill-paper sm:size-8" aria-hidden>
                    <path d="M7 4.5v15l12-7.5z" />
                  </svg>
                </span>
              </span>
              <span className="absolute right-4 bottom-4 mono text-xs text-paper/80 sm:right-7 sm:bottom-6">
                {clock(info?.length ?? 0)} · sound on
              </span>
            </button>
          )}
        </div>
      </div>
      <ol className="wrap mt-px grid gap-px sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {points.map((p, i) => (
          <li key={p.title}>
            <button type="button" onClick={() => play(p.at)} aria-current={now === i || undefined} className={cn("chapter", now === i && "is-on")}>
              <span className="mono text-xs text-[var(--accent)]">▶ {clock(p.at)}</span>
              <span className="display mt-3 block text-xl leading-tight md:text-2xl">{p.title}</span>
              <span className="mt-2 block text-sm text-muted">{p.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
