"use client"

import { cn } from "@/lib/cn"
import { useMotionPaused } from "@/lib/motion"
import { Fragment, useEffect, useRef } from "react"

const TEXTY = "input, textarea, select, [contenteditable='true']"
const INTERACTIVE = "a[href], button, [role='button'], summary, label, [data-cursor]"

/**
 * A drop of molten gold in place of the pointer: a hot core that tracks the mouse exactly,
 * and a lagging drop that stretches along its speed. Over links it swells; over anything
 * with data-cursor it fills with gold and says what a click does ("Play", "Enter", "View").
 * Buttons lean toward it. Mouse only, never under reduced motion or the motion pause.
 * It lives in the top layer (manual popover) so it stays above open dialogs.
 */
export function MoltenCursor() {
  const paused = useMotionPaused()
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el || paused) return
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const dot = el.querySelector<HTMLElement>(".tt-cursor-dot")
    const ring = el.querySelector<HTMLElement>(".tt-cursor-ring")
    const blob = el.querySelector<HTMLElement>(".tt-cursor-blob")
    const label = el.querySelector<HTMLElement>(".tt-cursor-label")
    if (!dot || !ring || !blob || !label) return
    const html = document.documentElement

    // Re-entering the top layer puts the cursor above whatever opened last.
    const raise = () => {
      try {
        if (el.matches(":popover-open")) el.hidePopover()
        el.showPopover()
      } catch {
        /* popover unsupported: the cursor stays in the page, below dialogs */
      }
    }
    raise()
    html.dataset.ttCursor = "on"

    let x = -100
    let y = -100
    let rx = x
    let ry = y
    let raf = 0
    let shown = false
    let magnet: HTMLElement | null = null

    const tick = () => {
      rx += (x - rx) * 0.22
      ry += (y - ry) * 0.22
      const dx = x - rx
      const dy = y - ry
      const v = Math.min(Math.hypot(dx, dy) / 90, 0.55)
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`
      ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`
      blob.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(3)}rad) scale(${(1 + v).toFixed(3)}, ${(1 - v * 0.45).toFixed(3)})`
      raf = Math.abs(dx) + Math.abs(dy) > 0.15 ? requestAnimationFrame(tick) : 0
    }

    const setMode = (target: EventTarget | null) => {
      const t = target instanceof Element ? target.closest<HTMLElement>(`${TEXTY}, ${INTERACTIVE}`) : null
      if (t?.matches(TEXTY)) {
        el.dataset.mode = "text"
        return
      }
      const text = t?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor
      if (text) {
        label.textContent = text
        el.dataset.mode = "label"
      } else {
        el.dataset.mode = t ? "link" : ""
      }
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      x = e.clientX
      y = e.clientY
      if (!shown) {
        shown = true
        rx = x
        ry = y
        el.dataset.shown = "true"
      }
      const m = e.target instanceof Element ? e.target.closest<HTMLElement>(".btn, [data-magnetic]") : null
      if (m !== magnet) {
        if (magnet) magnet.style.translate = ""
        magnet = m
      }
      if (magnet) {
        const b = magnet.getBoundingClientRect()
        const ox = ((x - (b.left + b.width / 2)) / b.width) * 10
        const oy = ((y - (b.top + b.height / 2)) / b.height) * 7
        magnet.style.translate = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`
      }
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const over = (e: PointerEvent) => setMode(e.target)
    const leave = () => {
      shown = false
      el.dataset.shown = "false"
    }
    const down = () => (el.dataset.down = "true")
    const up = () => (el.dataset.down = "false")
    const dialogs = new MutationObserver((records) => {
      if (records.some((r) => r.target instanceof HTMLDialogElement && r.target.open)) raise()
    })

    const popped = (e: Event) => {
      if (e.target !== el && e.target instanceof HTMLElement && e.target.matches(".drop:popover-open")) raise()
    }
    document.addEventListener("toggle", popped, true)
    dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] })
    window.addEventListener("pointermove", move, { passive: true })
    document.addEventListener("pointerover", over, { passive: true })
    html.addEventListener("pointerleave", leave)
    window.addEventListener("pointerdown", down, { passive: true })
    window.addEventListener("pointerup", up, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      dialogs.disconnect()
      document.removeEventListener("toggle", popped, true)
      window.removeEventListener("pointermove", move)
      document.removeEventListener("pointerover", over)
      html.removeEventListener("pointerleave", leave)
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointerup", up)
      if (magnet) magnet.style.translate = ""
      delete html.dataset.ttCursor
      el.dataset.shown = "false"
      try {
        el.hidePopover()
      } catch {}
    }
  }, [paused])

  return (
    <div ref={root} className="tt-cursor" popover="manual" aria-hidden>
      <div className="tt-cursor-ring">
        <div className="tt-cursor-blob" />
        <span className="tt-cursor-label" />
      </div>
      <div className="tt-cursor-dot" />
    </div>
  )
}

/**
 * Display type that heats up under the pointer: letters near it glow molten gold and
 * soften. Screen readers get the plain text once; the per-letter spans are hidden.
 * A zero-width space (​) marks where a long word may break on narrow screens.
 */
export function MoltenText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const chars = Array.from(el.querySelectorAll<HTMLElement>(".molten-c"))
    const host = el.closest("section, header") ?? el
    let centers: [number, number][] = []
    let radius = 140
    let px = 0
    let py = 0
    let raf = 0
    let hot = false

    const measure = () => {
      radius = parseFloat(getComputedStyle(el).fontSize) * 1.9
      centers = chars.map((c) => {
        const b = c.getBoundingClientRect()
        return [b.left + b.width / 2, b.top + b.height / 2]
      })
    }
    const paint = () => {
      raf = 0
      chars.forEach((c, i) => {
        const [cx, cy] = centers[i] ?? [0, 0]
        let p = hot ? Math.max(0, 1 - Math.hypot(px - cx, py - cy) / radius) : 0
        p = p * p * (3 - 2 * p)
        c.style.setProperty("--heat", p.toFixed(3))
      })
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const move = (e: Event) => {
      const pe = e as PointerEvent
      px = pe.clientX
      py = pe.clientY
      if (!hot) {
        hot = true
        measure()
      }
      schedule()
    }
    const leave = () => {
      hot = false
      schedule()
    }
    const remeasure = () => {
      if (hot) measure()
    }
    host.addEventListener("pointermove", move, { passive: true })
    host.addEventListener("pointerleave", leave)
    window.addEventListener("scroll", remeasure, { passive: true })
    window.addEventListener("resize", remeasure)
    return () => {
      cancelAnimationFrame(raf)
      host.removeEventListener("pointermove", move)
      host.removeEventListener("pointerleave", leave)
      window.removeEventListener("scroll", remeasure)
      window.removeEventListener("resize", remeasure)
    }
  }, [])

  const words = text.split(/(\s+|​)/)
  return (
    <span ref={ref} className={cn("molten", className)}>
      <span className="sr-only">{text.replace(/​/g, "")}</span>
      <span aria-hidden>
        {words.map((w, i) =>
          w === "​" ? (
            <wbr key={i} />
          ) : /^\s+$/.test(w) ? (
            <Fragment key={i}>{" "}</Fragment>
          ) : (
            <span key={i} className="whitespace-nowrap">
              {Array.from(w).map((ch, j) => (
                <span key={j} className="molten-c">
                  {ch}
                </span>
              ))}
            </span>
          ),
        )}
      </span>
    </span>
  )
}
