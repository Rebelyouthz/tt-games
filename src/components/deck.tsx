"use client"

import { PlayGate } from "@/components/access"
import { LoopVideo } from "@/components/media"
import { games } from "@/data/games"
import { asset } from "@/lib/asset"
import { playClick } from "@/lib/audio"
import { cn } from "@/lib/cn"
import { useMotionPaused } from "@/lib/motion"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"

const FAR = 90
const FAST = 0.55
const n = games.length

/** Paint what the card shows right now (video frame or still) into a canvas of the card's size. */
function snapshot(card: HTMLElement) {
  const width = card.offsetWidth
  const height = card.offsetHeight
  const canvas = document.createElement("canvas")
  const scale = Math.min(1.5, devicePixelRatio)
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext("2d")
  const video = card.querySelector("video")
  const img = card.querySelector("img")
  const live = video && video.readyState > 1
  const src = live ? video : img
  if (!ctx || !src) return null
  const w = live ? video.videoWidth : (img?.naturalWidth ?? 0)
  const h = live ? video.videoHeight : (img?.naturalHeight ?? 0)
  if (!w || !h) return null
  const k = Math.max(canvas.width / w, canvas.height / h)
  ctx.drawImage(src, (canvas.width - w * k) / 2, (canvas.height - h * k) / 2, w * k, h * k)
  // The lettering goes with the picture, so nothing blinks out when the card is cut.
  const shade = ctx.createLinearGradient(0, canvas.height, 0, canvas.height * 0.4)
  shade.addColorStop(0, "rgb(10 8 6 / .94)")
  shade.addColorStop(1, "rgb(10 8 6 / 0)")
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const title = card.querySelector<HTMLElement>(".deck-title")
  if (title) {
    const css = getComputedStyle(title)
    const size = parseFloat(css.fontSize)
    const text = card.querySelector<HTMLElement>(".deck-text")
    ctx.scale(scale, scale)
    ctx.font = `${css.fontWeight} ${size}px ${css.fontFamily}`
    ctx.letterSpacing = css.letterSpacing
    ctx.fillStyle = css.color
    ctx.fillText(title.textContent ?? "", title.offsetLeft, (text?.offsetTop ?? 0) + title.offsetTop + size * 0.82)
  }
  return canvas
}

/** Cut the card in two along the swipe and let the halves fall apart. Only transforms move. */
function slash(card: HTMLElement, dx: number, dy: number) {
  const shot = snapshot(card)
  const host = card.parentElement
  if (!shot || !host) return
  const w = card.offsetWidth
  const h = card.offsetHeight
  // The cut follows the hand, but never so steep that a half becomes a sliver.
  const tilt = Math.max(-0.5, Math.min(0.5, Math.atan2(dy, Math.abs(dx)) || -0.16)) * Math.sign(dx || 1)
  const a = Math.abs(tilt) < 0.08 ? -0.16 : tilt
  const [ux, uy] = [Math.cos(a), Math.sin(a)]
  const far = w + h
  const at = (along: number, off: number) => `${w / 2 + ux * along - uy * off}px ${h / 2 + uy * along + ux * off}px`
  const from = getComputedStyle(card).transform
  const start = from === "none" ? "" : from
  const pieces = [-1, 1].map((side) => {
    const half = side < 0 ? shot : document.createElement("canvas")
    if (side > 0) {
      half.width = shot.width
      half.height = shot.height
      half.getContext("2d")?.drawImage(shot, 0, 0)
    }
    half.className = "deck-half"
    half.style.clipPath = `polygon(${at(-far, 0)}, ${at(far, 0)}, ${at(far, side * far)}, ${at(-far, side * far)})`
    host.append(half)
    const go = Math.sign(dx || 1)
    half
      .animate(
        [
          { transform: `${start} translate(0, 0)`, opacity: 1 },
          { transform: `${start} translate(${side * go * 14}px, ${side * 16}px) rotate(${side * 1.2}deg)`, opacity: 1, offset: 0.22, easing: "cubic-bezier(.4,0,.8,.4)" },
          { transform: `${start} translate(${go * w * (side < 0 ? 0.75 : 0.35)}px, ${side * h * 0.72}px) rotate(${side * go * 16}deg)`, opacity: 0 },
        ],
        { duration: 640, easing: "cubic-bezier(.2,.9,.3,1)", fill: "forwards" },
      )
      .finished.finally(() => half.remove())
    return half
  })
  const blade = document.createElement("i")
  blade.className = "deck-blade"
  blade.style.rotate = `${a}rad`
  host.append(blade)
  blade.animate([{ scale: "0 1", opacity: 1 }, { scale: "1 1", opacity: 1, offset: 0.35 }, { scale: "1 0", opacity: 0 }], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1)", fill: "forwards" }).finished.finally(() => blade.remove())
  return pieces
}

/**
 * The home page's hand of cards. Swipe right and the card is cut in two and the next game lies
 * under it, swipe left to go back, swipe up to enter the game. The buttons, the index and the
 * arrow keys do the same things.
 */
export function Deck() {
  const [i, setI] = useState(0)
  const paused = useMotionPaused()
  const top = useRef<HTMLElement | null>(null)
  const enter = useRef<HTMLAnchorElement>(null)
  const drag = useRef<{ x: number; y: number; t: number; dx: number; dy: number; id: number } | null>(null)
  const game = games[i]

  const settle = useCallback((el: HTMLElement) => {
    el.style.transition = ""
    el.style.transform = ""
    el.style.removeProperty("--right")
    el.style.removeProperty("--up")
  }, [])

  const show = useCallback(
    (to: number, dx = 220, dy = -36) => {
      const el = top.current
      playClick()
      if (el) {
        if (!paused) slash(el, dx, dy)
        settle(el)
      }
      setI(((to % n) + n) % n)
    },
    [paused, settle],
  )

  const open = useCallback(() => {
    const el = top.current
    if (el && !paused) {
      el.style.transition = "transform .5s cubic-bezier(.5,0,.2,1)"
      el.style.transform = "translateY(-14%) scale(1.06)"
    }
    enter.current?.click()
  }, [paused])

  const down = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as Element).closest("button, a")) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, dy: 0, id: e.pointerId }
    e.currentTarget.style.transition = "none"
  }
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    d.dx = e.clientX - d.x
    d.dy = e.clientY - d.y
    const el = e.currentTarget
    const y = d.dy < 0 ? d.dy : d.dy * 0.25
    el.style.transform = `translate3d(${d.dx}px, ${y}px, 0) rotate(${d.dx / 38}deg)`
    const up = d.dy < 0 && -d.dy > Math.abs(d.dx)
    el.style.setProperty("--right", String(up ? 0 : Math.min(1, Math.abs(d.dx) / FAR)))
    el.style.setProperty("--up", String(up ? Math.min(1, -d.dy / FAR) : 0))
  }
  const up = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    const el = e.currentTarget
    const ms = Math.max(1, e.timeStamp - d.t)
    const flick = ms < 320
    const ax = Math.abs(d.dx)
    if (e.type !== "pointercancel" && d.dy < 0 && -d.dy > ax && (-d.dy > FAR || (flick && -d.dy / ms > FAST))) return open()
    if (e.type !== "pointercancel" && ax > Math.abs(d.dy) && (ax > FAR || (flick && ax / ms > FAST))) return show(d.dx > 0 ? i + 1 : i - 1, d.dx, d.dy)
    settle(el)
  }

  // Coming back with the browser's back button must not leave the card half way up.
  useEffect(() => {
    const el = top.current
    const reset = () => el && settle(el)
    window.addEventListener("pageshow", reset)
    return () => window.removeEventListener("pageshow", reset)
  }, [settle])

  return (
    <section
      data-hero
      className="deck"
      aria-roledescription="carousel"
      aria-label="The games"
      style={{ ["--accent" as string]: game.accent }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") show(i + 1)
        else if (e.key === "ArrowLeft") show(i - 1, -220)
        else if (e.key === "ArrowUp") open()
        else return
        e.preventDefault()
      }}
    >
      <h1 className="sr-only">TT Games, TimmieTooth Games</h1>
      {/* eslint-disable-next-line @next/next/no-img-element -- a blurred echo of the card */}
      <img key={game.id} className="deck-glow" src={asset(`${game.loop}.webp`)} alt="" aria-hidden />

      <div className="deck-stack">
        {games.map((g, k) => {
          const o = (k - i + n) % n
          if (o > 2 && o < n - 1) return null
          const first = o === 0
          return (
            <article
              key={g.id}
              ref={(el) => {
                if (first && el) top.current = el
              }}
              className="deck-card"
              data-cursor={first ? "Swipe" : undefined}
              data-o={o > 2 ? "gone" : o}
              inert={!first}
              aria-roledescription="slide"
              aria-label={`${k + 1} of ${n}: ${g.title}`}
              style={{ ["--accent" as string]: g.accent }}
              {...(first ? { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up } : {})}
            >
              {first ? (
                <LoopVideo base={g.loop} eager label={`${g.title} gameplay`} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={asset(`${g.loop}.webp`)} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
              )}
              <div className="deck-shade" />
              <span className="deck-cue" data-way="up" aria-hidden>
                ↑ Enter
              </span>
              <span className="deck-cue" data-way="right" aria-hidden>
                Next →
              </span>
              <div className="deck-text">
                <p className="kicker" style={{ color: g.accent }}>
                  {g.chapter} · {g.kicker}
                </p>
                <h2 className="deck-title">{g.title}</h2>
                <p className="italic-serif text-[length:var(--step-1)] leading-snug text-paper/90">{g.tagline}</p>
                <p className="mt-3 flex flex-wrap gap-2 max-sm:hidden">
                  {[g.status, ...g.meta].map((m) => (
                    <span key={m} className="chip bg-black/45">
                      {m}
                    </span>
                  ))}
                </p>
              </div>
            </article>
          )
        })}
      </div>

      <div className="deck-actions">
        <button type="button" className="btn deck-step" onClick={() => show(i - 1, -220)} aria-label="Previous game">
          ←
        </button>
        <Link ref={enter} href={game.href} className="btn btn-solid" onClick={() => playClick()}>
          Enter <span aria-hidden>↑</span>
          <span className="sr-only">{game.title}</span>
        </Link>
        {game.alpha ? <PlayGate id={game.id} short className="btn bg-black/40" /> : null}
        <button type="button" className="btn deck-step" onClick={() => show(i + 1)} aria-label="Next game">
          →
        </button>
      </div>

      <ol className="deck-index" aria-label="Choose a game">
        {games.map((g, k) => (
          <li key={g.id}>
            <button type="button" onClick={() => k !== i && show(k, k > i ? 220 : -220)} aria-current={k === i || undefined} aria-label={g.title} className={cn("deck-tab", k === i && "is-on")} style={{ ["--accent" as string]: g.accent }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(`${g.loop}.webp`)} alt="" loading="lazy" draggable={false} />
              <span>{g.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <a href="#reel" className="deck-more">
        Trailers, builds and news <span aria-hidden>↓</span>
      </a>
      <p className="sr-only" aria-live="polite">
        {game.title}
      </p>
    </section>
  )
}
