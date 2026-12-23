"use client"

import { asset } from "@/lib/asset"
import { useMotionPaused } from "@/lib/motion"
import { useVisible } from "@/lib/visible"
import { useEffect, useRef, useState, type CSSProperties } from "react"

const COUNT = 20
const HIT = 9
/** How long each frame stays, in ticks. Even is a flipbook; the other one winds up, snaps and holds the hit. */
const even = Array<number>(COUNT).fill(2)
const heavy = [3, 3, 4, 4, 2, 1, 1, 1, 1, 7, 4, 2, 1, 1, 2, 2, 2, 2, 3, 4]
const cell = (i: number) => `${((i % 10) / 9) * 100}% ${Math.floor(i / 10) * 100}%`

export function SpriteDemo() {
  const root = useRef<HTMLDivElement>(null)
  const seen = useVisible(root)
  const still = useMotionPaused()
  const [play, setPlay] = useState(true)
  const [frame, setFrame] = useState(HIT)
  const [onion, setOnion] = useState(false)
  const [line, setLine] = useState(false)
  const [weight, setWeight] = useState(true)
  const holds = weight ? heavy : even
  const running = play && seen && !still

  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => setFrame((frame + 1) % COUNT), holds[frame] * 32)
    return () => window.clearTimeout(t)
  }, [running, frame, holds])

  const sheet: CSSProperties = { backgroundImage: `url(${asset("/media/apps/father-kick.avif")})` }
  return (
    <div ref={root} className="demo demo-sprite">
      <div className="sprite-stage" data-hit={(weight && frame === HIT) || undefined}>
        {onion
          ? [2, 1].map((back) => <i key={back} className="sprite" style={{ ...sheet, backgroundPosition: cell((frame - back + COUNT) % COUNT), opacity: 0.42 / back }} />)
          : null}
        <i className="sprite" role="img" aria-label="Father from HnT, kicking" style={{ ...sheet, backgroundPosition: cell(frame) }} />
        {line ? <span className="sprite-line" aria-hidden /> : null}
      </div>
      <ol className="sprite-strip" aria-label="Frames">
        {holds.map((h, i) => (
          <li key={i} style={{ flexGrow: h }}>
            <button
              type="button"
              aria-label={`Frame ${i + 1}, held ${h * 32} ms`}
              aria-current={i === frame || undefined}
              onClick={() => {
                setPlay(false)
                setFrame(i)
              }}
            />
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-solid" onClick={() => setPlay(!play)}>
          {play ? "Stop" : "Play"}
        </button>
        {(
          [
            ["Weight", weight, setWeight],
            ["Onion skin", onion, setOnion],
            ["Ground line", line, setLine],
          ] as const
        ).map(([name, on, set]) => (
          <button key={name} type="button" className="chip cursor-pointer" aria-pressed={on} onClick={() => set(!on)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
