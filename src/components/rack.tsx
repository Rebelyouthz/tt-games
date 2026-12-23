"use client"

import { VideoSources } from "@/components/media"
import type { Trailer } from "@/data/films"
import { asset } from "@/lib/asset"
import { playClick } from "@/lib/audio"
import { watched } from "@/lib/fan"
import Link from "next/link"
import { useRef, useState } from "react"

/** How far a case has to be pulled up before it goes in the player. */
const PULL = 56

/**
 * The trailers as cases in a rack, spines out. Pull one up, or press it, and it goes in the
 * player above. When a film ends the next case comes forward by itself.
 */
export function Rack({ films }: { films: Trailer[] }) {
  const [i, setI] = useState(0)
  const [on, setOn] = useState(false)
  const pull = useRef<{ y: number; el: HTMLElement; far: number } | null>(null)
  const film = films[i]

  const load = (k: number, play = true) => {
    playClick()
    setI(k)
    setOn(play)
    if (play) watched(films[k].base, `${films[k].title}, trailer`)
  }
  const drop = (e: React.PointerEvent) => {
    const p = pull.current
    if (!p) return
    p.el.style.translate = ""
    p.el.style.transitionDuration = ""
    // A pulled case is loaded by the click that follows; one let go too early slides back.
    if (e.type === "pointercancel" || (p.far > 8 && p.far < PULL)) p.el.dataset.back = "true"
    pull.current = null
  }

  return (
    <div className="rack" style={{ ["--accent" as string]: film.accent }}>
      <div className="rack-screen">
        {on ? (
          <video
            key={film.id}
            controls
            autoPlay
            playsInline
            poster={asset(`${film.base}.webp`)}
            aria-label={`${film.title}, trailer`}
            onEnded={() => load((i + 1) % films.length, false)}
          >
            <VideoSources base={film.base} />
          </video>
        ) : (
          <button type="button" onClick={() => load(i)} data-cursor="Play" aria-label={`Play the ${film.title} trailer, ${film.length}, with sound`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={film.id} src={asset(`${film.base}.webp`)} alt="" decoding="async" loading="lazy" />
            <span className="rack-play" aria-hidden>
              <svg viewBox="0 0 24 24">
                <path d="M7 4.5v15l12-7.5z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <div className="rack-label">
        <p>
          <span className="display text-xl md:text-2xl">{film.title}</span>
          <span className="text-sm text-muted">{film.hook}</span>
        </p>
        {film.href ? (
          <Link href={film.href} className="btn">
            {film.id === "studio" ? "To the games" : "To the game"}
          </Link>
        ) : null}
      </div>
      <ul className="rack-shelf" aria-label="Choose a trailer">
        {films.map((f, k) => (
          <li key={f.id} style={{ ["--accent" as string]: f.accent }}>
            <button
              type="button"
              className="case"
              aria-pressed={k === i}
              data-cursor="Pull"
              aria-label={`${f.title}, ${f.length}`}
              onPointerDown={(e) => {
                delete e.currentTarget.dataset.back
                pull.current = { y: e.clientY, el: e.currentTarget, far: 0 }
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => {
                const p = pull.current
                if (!p) return
                p.far = Math.max(0, p.y - e.clientY)
                p.el.style.transitionDuration = "0s"
                p.el.style.translate = `0 ${-Math.min(p.far, PULL * 1.6)}px`
              }}
              onPointerUp={drop}
              onPointerCancel={drop}
              onClick={(e) => {
                if (e.currentTarget.dataset.back) {
                  delete e.currentTarget.dataset.back
                  return
                }
                load(k)
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(`${f.base}.webp`)} alt="" loading="lazy" decoding="async" draggable={false} />
              <span className="case-title">{f.title}</span>
              <span className="case-time">{f.length}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
