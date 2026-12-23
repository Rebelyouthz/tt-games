"use client"

import { TuffieArt } from "@/components/tuffie"
import { playDrop, playThud } from "@/lib/audio"
import { rained, stageOf, useFan } from "@/lib/fan"
import { useEffect, useRef, useState } from "react"

const SECONDS = 30
/** Everything that moves is made once and reused, so a round never allocates while it runs. */
const DROPS = 36
const BITS = 90

type Kind = 0 | 1 | 2 // gold, gem, soot
type Drop = { on: boolean; kind: Kind; x: number; y: number; v: number; r: number; spin: number }
type Bit = { life: number; x: number; y: number; vx: number; vy: number; r: number; kind: Kind }

/** The three things that fall, painted once to small canvases instead of every frame. */
function sprites(k: number) {
  const make = (paint: (c: CanvasRenderingContext2D) => void) => {
    const el = document.createElement("canvas")
    el.width = el.height = Math.ceil(64 * k)
    const c = el.getContext("2d")!
    c.scale(k, k)
    c.translate(32, 32)
    paint(c)
    return el
  }
  const gold = make((c) => {
    const g = c.createRadialGradient(-5, 0, 2, 0, 6, 22)
    g.addColorStop(0, "#fff4cf")
    g.addColorStop(0.35, "#f1bd55")
    g.addColorStop(1, "#7a4312")
    c.fillStyle = g
    c.beginPath()
    c.moveTo(0, -27)
    c.bezierCurveTo(3, -10, 16, -2, 16, 11)
    c.arc(0, 11, 16, 0, Math.PI)
    c.bezierCurveTo(-16, -2, -3, -10, 0, -27)
    c.fill()
    c.fillStyle = "rgba(255,255,255,.75)"
    c.beginPath()
    c.ellipse(-6, 6, 3, 6, 0.4, 0, 7)
    c.fill()
  })
  const gem = make((c) => {
    c.fillStyle = "#d0202a"
    c.strokeStyle = "#ffd98a"
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(0, -22)
    c.lineTo(15, 0)
    c.lineTo(0, 22)
    c.lineTo(-15, 0)
    c.closePath()
    c.fill()
    c.stroke()
    c.fillStyle = "rgba(255,255,255,.55)"
    c.beginPath()
    c.moveTo(0, -16)
    c.lineTo(-9, 0)
    c.lineTo(0, 0)
    c.fill()
  })
  const soot = make((c) => {
    c.fillStyle = "#2b2725"
    c.strokeStyle = "#8b7a6c"
    c.lineWidth = 2
    c.beginPath()
    for (let i = 0; i < 11; i++) c.lineTo(Math.cos((i / 11) * 6.283) * (i % 2 ? 14 : 20), Math.sin((i / 11) * 6.283) * (i % 2 ? 15 : 19))
    c.closePath()
    c.fill()
    c.stroke()
  })
  return [gold, gem, soot] as const
}

/**
 * Gold Rain: the mark drips, your Tuffie runs. Gold is one, a gem is five, soot takes three and
 * stops it for a moment. Pointer, finger or arrow keys.
 */
export function GoldRain({ onClose }: { onClose: () => void }) {
  const fan = useFan()
  const [round, setRound] = useState(0)
  const [end, setEnd] = useState<{ caught: number; record: boolean; xp: number } | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const score = useRef<HTMLSpanElement>(null)
  const time = useRef<HTMLSpanElement>(null)
  const { stage } = stageOf(fan)

  useEffect(() => {
    const el = canvas.current
    const me = hero.current
    if (!el || !me || !round) return
    const c = el.getContext("2d")!
    const k = Math.min(devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    const size = () => {
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * k
      el.height = h * k
      c.setTransform(k, 0, 0, k, 0, 0)
    }
    size()
    const art = sprites(k)
    const drops: Drop[] = Array.from({ length: DROPS }, () => ({ on: false, kind: 0, x: 0, y: 0, v: 0, r: 0, spin: 0 }))
    const bits: Bit[] = Array.from({ length: BITS }, () => ({ life: 0, x: 0, y: 0, vx: 0, vy: 0, r: 0, kind: 0 }))
    const tints = ["#f6c867", "#e2323b", "#6d625a"]
    let nextBit = 0
    let x = w / 2
    let aim = x
    let key = 0
    let left = SECONDS
    let wait = 0
    let caught = 0
    let run = 0
    let stun = 0
    let hop = 0
    let last = 0
    let raf = 0

    const burst = (px: number, py: number, kind: Kind) => {
      for (let i = 0; i < 9; i++) {
        const b = bits[(nextBit = (nextBit + 1) % BITS)]
        const a = -Math.PI * (0.1 + 0.8 * Math.random())
        const s = 90 + Math.random() * 190
        b.life = 0.55
        b.x = px
        b.y = py
        b.vx = Math.cos(a) * s
        b.vy = Math.sin(a) * s
        b.r = 1.5 + Math.random() * 3
        b.kind = kind
      }
    }

    const frame = (now: number) => {
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0
      last = now
      left -= dt
      stun = Math.max(0, stun - dt)
      hop = Math.max(0, hop - dt * 4)
      const heat = 1 - left / SECONDS
      const reach = Math.min(64, w * 0.12)
      if (key) aim = Math.max(reach, Math.min(w - reach, x + key * 260))
      const before = x
      if (!stun) x += (aim - x) * (1 - Math.exp(-dt * 11))
      const floor = h - 30

      wait -= dt
      if (wait <= 0 && left > 1) {
        wait = 0.4 - 0.2 * heat
        const d = drops.find((q) => !q.on)
        if (d) {
          const roll = Math.random()
          d.on = true
          d.kind = roll < 0.06 ? 1 : roll < 0.2 + heat * 0.12 ? 2 : 0
          d.x = 24 + Math.random() * (w - 48)
          d.y = -30
          d.v = (170 + 210 * heat) * (0.8 + Math.random() * 0.5) * Math.min(1.25, h / 460)
          d.r = d.kind === 1 ? 0.8 : 0.55 + Math.random() * 0.3
          d.spin = Math.random() * 6
        }
      }

      c.clearRect(0, 0, w, h)
      for (const d of drops) {
        if (!d.on) continue
        d.y += d.v * dt
        d.spin += dt * 3
        if (d.y > floor - 74 && d.y < floor && Math.abs(d.x - x) < reach) {
          d.on = false
          burst(d.x, d.y, d.kind)
          if (d.kind === 2) {
            caught = Math.max(0, caught - 3)
            run = 0
            stun = 0.45
            playThud()
          } else {
            caught += d.kind ? 5 : 1
            playDrop(run++)
            hop = 1
          }
          if (score.current) score.current.textContent = String(caught)
          continue
        }
        if (d.y > floor + 8) {
          d.on = false
          if (d.kind === 0) run = 0
          burst(d.x, floor, d.kind)
          continue
        }
        const s = 64 * d.r
        if (d.kind === 0) c.drawImage(art[0], d.x - s / 2, d.y - s / 2, s, s)
        else {
          c.save()
          c.translate(d.x, d.y)
          if (d.kind === 1) c.scale(Math.cos(d.spin), 1)
          else c.rotate(d.spin)
          c.drawImage(art[d.kind], -s / 2, -s / 2, s, s)
          c.restore()
        }
      }
      for (const b of bits) {
        if (b.life <= 0) continue
        b.life -= dt
        b.vy += 620 * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        c.globalAlpha = Math.max(0, b.life / 0.55)
        c.fillStyle = tints[b.kind]
        c.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2)
      }
      c.globalAlpha = 1

      const lean = Math.max(-14, Math.min(14, ((x - before) / Math.max(dt, 0.001)) * 0.02))
      me.style.transform = `translate3d(${x}px, ${-hop * 14}px, 0) translateX(-50%) rotate(${stun ? Math.sin(now / 28) * 9 : lean}deg)`
      if (time.current) time.current.style.scale = `${Math.max(0, left / SECONDS)} 1`

      if (left > 0) raf = requestAnimationFrame(frame)
      else {
        c.clearRect(0, 0, w, h)
        setEnd({ caught, ...rained(caught) })
      }
    }
    raf = requestAnimationFrame(frame)

    const move = (e: PointerEvent) => (aim = e.clientX - el.getBoundingClientRect().left)
    const press = (e: KeyboardEvent) => {
      const way = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0
      if (!way) return
      e.preventDefault()
      key = e.type === "keydown" ? way : 0
    }
    const seen = () => {
      cancelAnimationFrame(raf)
      last = 0
      if (!document.hidden && left > 0) raf = requestAnimationFrame(frame)
    }
    const field = el.parentElement!
    field.addEventListener("pointermove", move)
    field.addEventListener("pointerdown", move)
    window.addEventListener("keydown", press)
    window.addEventListener("keyup", press)
    window.addEventListener("resize", size)
    document.addEventListener("visibilitychange", seen)
    return () => {
      cancelAnimationFrame(raf)
      field.removeEventListener("pointermove", move)
      field.removeEventListener("pointerdown", move)
      window.removeEventListener("keydown", press)
      window.removeEventListener("keyup", press)
      window.removeEventListener("resize", size)
      document.removeEventListener("visibilitychange", seen)
    }
  }, [round])

  const start = () => {
    setEnd(null)
    setRound((n) => n + 1)
  }
  const name = fan.account?.tuffie ?? "Your Tuffie"

  return (
    <div className="rain">
      <div className="rain-bar">
        <p>
          <span ref={score} className="display text-3xl text-gold">
            0
          </span>{" "}
          <span className="text-sm text-dim">drops · best {fan.best}</span>
        </p>
        <button type="button" className="btn min-h-10 px-3 py-2" onClick={onClose} aria-label="Leave the game">
          ✕
        </button>
      </div>
      <span className="rain-time" aria-hidden>
        <span ref={time} />
      </span>
      <div className="rain-field">
        <canvas ref={canvas} aria-label="Gold Rain" />
        <div ref={hero} className="rain-hero" hidden={!round}>
          <TuffieArt stage={stage.id === "egg" ? "spark" : stage.id} color={fan.account?.color} wear={fan.wear} />
        </div>
        {!round || end ? (
          <div className="rain-card" role="status">
            {end ? (
              <>
                <p className="kicker">{end.record && end.caught ? "New best" : "Time"}</p>
                <p className="display title-lg text-gold">{end.caught}</p>
                <p className="text-muted">
                  {end.xp ? `+${end.xp} sparks. ` : end.caught ? "The rain has paid all it pays today. " : ""}
                  {name} wants to go again.
                </p>
              </>
            ) : (
              <>
                <h2 className="title-md">Gold Rain</h2>
                <p className="max-w-[34ch] text-muted">Catch the gold. Red gems are worth five. Soot costs three and stops {name} in its tracks.</p>
              </>
            )}
            <button type="button" className="btn btn-solid" onClick={start} autoFocus>
              {end ? "Again" : "Start"}
            </button>
            <p className="text-sm text-dim">Mouse, finger or arrow keys · {SECONDS} seconds</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
