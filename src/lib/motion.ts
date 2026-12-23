"use client"

import { useSyncExternalStore } from "react"

// One switch for everything that moves on its own: loops, the hero shader,
// the marquee and the grain (WCAG 2.2.2). Defaults to paused when the
// visitor asks the OS for reduced motion.

const KEY = "tt-motion"
const listeners = new Set<() => void>()

function read(): boolean {
  if (typeof window === "undefined") return false
  const stored = localStorage.getItem(KEY)
  if (stored === "paused") return true
  if (stored === "on") return false
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function applyMotion(paused: boolean) {
  document.documentElement.dataset.motion = paused ? "paused" : "on"
}

export function setMotionPaused(paused: boolean) {
  localStorage.setItem(KEY, paused ? "paused" : "on")
  applyMotion(paused)
  listeners.forEach((fn) => fn())
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  const media = window.matchMedia("(prefers-reduced-motion: reduce)")
  media.addEventListener("change", fn)
  return () => {
    listeners.delete(fn)
    media.removeEventListener("change", fn)
  }
}

/** True when ambient motion should be still. Server render assumes motion is on. */
export function useMotionPaused() {
  return useSyncExternalStore(subscribe, read, () => false)
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}
