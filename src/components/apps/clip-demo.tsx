"use client"

import { VideoSources } from "@/components/media"
import { asset } from "@/lib/asset"
import { useMotionPaused } from "@/lib/motion"
import { useVisible } from "@/lib/visible"
import { useEffect, useRef, useState, type PointerEvent } from "react"

const words = "She told her daughter she would be gone for nine minutes".split(" ")
const layouts = ["Crop", "Split", "Blur"] as const
const BASE = "/media/loops/zero-point"
/** A 9:16 window in a 16:9 picture takes up this much of its width. */
const WIDE = (9 / 16) * (9 / 16)

/** One video, one canvas: the phone is painted from the same frames, so the two can never drift apart. */
export function ClipDemo() {
  const root = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const seen = useVisible(root)
  const still = useMotionPaused()
  const [x, setX] = useState(0.5)
  const [layout, setLayout] = useState<(typeof layouts)[number]>("Crop")
  const [word, setWord] = useState(0)
  const [ready, setReady] = useState(false)
  const now = useRef({ x, layout })
  useEffect(() => {
    now.current = { x, layout }
  }, [x, layout])

  useEffect(() => {
    const el = video.current
    if (!el || !seen) return
    if (still) return el.pause()
    el.play().catch(() => {})
    return () => el.pause()
  }, [seen, still, ready])

  useEffect(() => {
    if (!seen || still) return
    const t = window.setInterval(() => setWord((w) => (w + 1) % (words.length + 2)), 330)
    return () => window.clearInterval(t)
  }, [seen, still])

  useEffect(() => {
    const el = video.current
    const ctx = canvas.current?.getContext("2d", { alpha: false })
    if (!el || !ctx || !seen) return
    let id = 0
    const W = 270
    const H = 480
    const paint = () => {
      id = requestAnimationFrame(paint)
      if (el.readyState < 2) return
      const vw = el.videoWidth
      const vh = el.videoHeight
      const { x, layout } = now.current
      const w = vw * WIDE
      if (layout === "Crop") ctx.drawImage(el, x * (vw - w), 0, w, vh, 0, 0, W, H)
      else if (layout === "Split") {
        // The chosen part above, the whole picture's middle below.
        const half = vw * WIDE * 2 * 0.8
        ctx.drawImage(el, x * (vw - half), vh * 0.1, half, vh * 0.8, 0, 0, W, H / 2)
        ctx.drawImage(el, (vw - half) / 2, vh * 0.1, half, vh * 0.8, 0, H / 2, W, H / 2)
        ctx.fillStyle = "#0d0b09"
        ctx.fillRect(0, H / 2 - 2, W, 4)
      } else {
        // A tiny copy blown up is a blur that costs nothing.
        ctx.drawImage(el, x * (vw - w), 0, w, vh, 0, 0, 14, 25)
        ctx.drawImage(ctx.canvas, 0, 0, 14, 25, 0, 0, W, H)
        ctx.fillStyle = "rgb(0 0 0 / .35)"
        ctx.fillRect(0, 0, W, H)
        const h = (W * vh) / vw
        ctx.drawImage(el, 0, 0, vw, vh, 0, (H - h) / 2, W, h)
      }
    }
    id = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(id)
  }, [seen])

  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId)
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = e.currentTarget.getBoundingClientRect()
    setX(Math.min(1, Math.max(0, ((e.clientX - r.left) / r.width - WIDE / 2) / (1 - WIDE))))
  }
  const from = Math.floor(Math.min(word, words.length - 1) / 3) * 3
  return (
    <div ref={root} className="demo demo-clip">
      <div>
        <div className="clip-wide" onPointerDown={drag} onPointerMove={drag} style={{ ["--x" as string]: x }}>
          <video ref={video} muted loop playsInline crossOrigin="anonymous" poster={asset(`${BASE}.webp`)} preload="none" onCanPlay={() => setReady(true)} aria-label="Zero Point: Recalled, being played">
            {seen || ready ? <VideoSources base={BASE} /> : null}
          </video>
          <i className="clip-frame" aria-hidden />
        </div>
        <label className="mt-4 grid gap-2 text-sm text-muted">
          Where the frame stands
          <input type="range" min={0} max={1} step={0.01} value={x} onChange={(e) => setX(+e.target.value)} />
        </label>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Layout">
          {layouts.map((l) => (
            <button key={l} type="button" className="chip cursor-pointer" aria-pressed={layout === l} onClick={() => setLayout(l)}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="clip-phone">
        <canvas ref={canvas} width={270} height={480} style={{ backgroundImage: `url(${asset(`${BASE}-s.webp`)})` }} />
        <p aria-hidden>
          {words.slice(from, from + 3).map((w, i) => (
            <span key={w + i} data-on={from + i === word || undefined}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </div>
  )
}
