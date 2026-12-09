"use client"

/**
 * Interface sound, synthesised with Web Audio: no files, no library. A short metallic tick for
 * clicks and a two-note chime for Tuffie rewards. Muted until the visitor turns sound on.
 */

let mutedCache: boolean | null = null
const listeners = new Set<() => void>()
let ctx: AudioContext | null = null

export function isMuted() {
  if (typeof window === "undefined") return true
  if (mutedCache === null) {
    try {
      mutedCache = localStorage.getItem("tt-sound") !== "on"
    } catch {
      mutedCache = true
    }
  }
  return mutedCache
}

export function subscribeMuted(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function setMuted(muted: boolean) {
  mutedCache = muted
  try {
    localStorage.setItem("tt-sound", muted ? "off" : "on")
  } catch {}
  listeners.forEach((fn) => fn())
}

function audio() {
  if (isMuted() || typeof window === "undefined") return null
  ctx ??= new AudioContext()
  if (ctx.state === "suspended") void ctx.resume()
  return ctx
}

/** One struck-metal partial: a sine that drops a little in pitch and rings out. */
function ping(ac: AudioContext, at: number, freq: number, gain: number, decay: number) {
  const osc = ac.createOscillator()
  const amp = ac.createGain()
  osc.type = "sine"
  osc.frequency.setValueAtTime(freq, at)
  osc.frequency.exponentialRampToValueAtTime(freq * 0.985, at + decay)
  amp.gain.setValueAtTime(0.0001, at)
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.004)
  amp.gain.exponentialRampToValueAtTime(0.0001, at + decay)
  osc.connect(amp).connect(ac.destination)
  osc.start(at)
  osc.stop(at + decay + 0.02)
}

export function playClick() {
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime
  ping(ac, t, 1760, 0.05, 0.09)
  ping(ac, t, 2637, 0.02, 0.06)
}

export function playChime() {
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime
  ping(ac, t, 1318.5, 0.06, 0.5)
  ping(ac, t + 0.09, 1975.5, 0.05, 0.7)
}
