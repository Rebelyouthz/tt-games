"use client"

import type Lenis from "lenis"

// Lenis keeps native scrolling (so CSS scroll timelines, ScrollTrigger and
// anchors still work) and only smooths the wheel. One instance for the app.
let lenis: Lenis | null = null
const ready = new Set<(l: Lenis) => void>()

export async function startSmoothScroll() {
  if (lenis || typeof window === "undefined") return lenis
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null
  const { default: L } = await import("lenis")
  lenis = new L({ autoRaf: true, lerp: 0.1, anchors: { offset: -80 }, allowNestedScroll: true })
  ready.forEach((fn) => fn(lenis!))
  ready.clear()
  return lenis
}

export function stopSmoothScroll() {
  lenis?.destroy()
  lenis = null
}

export function getLenis() {
  return lenis
}

/** Run once Lenis exists (immediately if it already does). */
export function onLenis(fn: (l: Lenis) => void) {
  if (lenis) fn(lenis)
  else ready.add(fn)
  return () => {
    ready.delete(fn)
  }
}
