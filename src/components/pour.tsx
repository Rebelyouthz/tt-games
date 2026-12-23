"use client"

import { asset, basePath } from "@/lib/asset"
import { playPour } from "@/lib/audio"
import { createPour, type Pour } from "@/lib/pour-gl"
import { useMotionPaused } from "@/lib/motion"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef } from "react"

const COVER = 640
const HOLD = 260
const DRAIN = 760
/** A slow page never keeps the visitor waiting behind the curtain longer than this. */
const PATIENCE = 5000

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const easeIn = (t: number) => t * t * (1.6 - 0.6 * t)

/** The internal page a click leads to, or null when the browser should handle it. */
function destination(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null
  const a = e.target instanceof Element ? e.target.closest("a") : null
  if (!a || !a.href || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null
  const url = new URL(a.href)
  if (url.origin !== location.origin || !url.pathname.startsWith(`${basePath}/`) || /\.\w+$/.test(url.pathname)) return null
  const flat = (p: string) => p.replace(/\/$/, "")
  if (flat(url.pathname) === flat(location.pathname)) return null
  return (url.pathname.slice(basePath.length) || "/") + url.search + url.hash
}

/**
 * Page changes: the TT Games mark pours over the screen, the page is swapped behind it, and it
 * runs off the bottom. Without WebGL2, or with motion paused, links work as usual.
 */
export function PagePour() {
  const path = usePathname()
  const router = useRouter()
  const paused = useMotionPaused()
  const canvas = useRef<HTMLCanvasElement>(null)
  const arrived = useRef<(() => void) | null>(null)

  useEffect(() => {
    arrived.current?.()
  }, [path])

  useEffect(() => {
    const el = canvas.current
    if (!el || paused) return
    let pour: Pour | null = null
    let dead = false
    let raf = 0
    let busy = false

    // Set up once the page is quiet, so the first visit never pays for it.
    const logo = new Image()
    const prepare = async () => {
      logo.src = asset("/brand/tt-logo-960.avif")
      try {
        await logo.decode()
      } catch {
        logo.src = asset("/brand/tt-logo.webp")
        await logo.decode().catch(() => {})
      }
      if (!dead && logo.naturalWidth) pour = createPour(el, logo)
    }
    const idle = window.setTimeout(prepare, 1200)

    const start = (to: string) => {
      const p = pour!
      busy = true
      p.resize()
      el.hidden = false
      try {
        el.showPopover()
      } catch {
        /* no popover support: the canvas still covers the page through its z-index */
      }
      playPour()
      const began = performance.now()
      let pushed = false
      let ready = Infinity
      let drainAt = Infinity
      arrived.current = () => (ready = Math.min(ready, performance.now()))

      const frame = (now: number) => {
        const t = now - began
        const time = t / 1000
        if (!pushed && t >= COVER) {
          pushed = true
          document.querySelectorAll<HTMLDialogElement>("dialog.menu[open], dialog.jump[open]").forEach((d) => d.close())
          router.push(to)
        }
        if (drainAt === Infinity && t >= COVER + HOLD && (ready < now - 60 || t > PATIENCE)) drainAt = now
        const c = clamp(t / COVER)
        const d = clamp((now - drainAt) / DRAIN)
        const e = easeIn(d)
        p.draw({
          time,
          front: mix(-0.52, 1.16, easeInOut(c)) + Math.max(0, time - COVER / 1000) * 2.4,
          back: d > 0 ? mix(-0.32, 1.34, e) : -2,
          logoY: mix(-0.42, 0.47, 1 - (1 - c) ** 2.2) + e * 0.95,
          melt: d > 0 ? d * 1.1 : Math.max(0, time - 0.7) * 0.05,
          logo: 1,
        })
        if (d < 1) {
          raf = requestAnimationFrame(frame)
          return
        }
        arrived.current = null
        busy = false
        try {
          el.hidePopover()
        } catch {}
        el.hidden = true
      }
      raf = requestAnimationFrame(frame)
    }

    const click = (e: MouseEvent) => {
      const to = destination(e)
      if (!to || !pour) return
      // next/link leaves a prevented click alone; the page is pushed once the screen is covered.
      e.preventDefault()
      if (!busy) start(to)
    }
    document.addEventListener("click", click, { capture: true })
    return () => {
      dead = true
      window.clearTimeout(idle)
      cancelAnimationFrame(raf)
      arrived.current = null
      document.removeEventListener("click", click, { capture: true })
      try {
        el.hidePopover()
      } catch {}
      el.hidden = true
    }
  }, [paused, router])

  return <canvas ref={canvas} className="page-pour" popover="manual" hidden aria-hidden />
}
