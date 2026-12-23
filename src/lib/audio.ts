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

/** The page change: a wet, falling rush with a low thud as the screen is covered. */
export function playPour() {
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime
  const noise = ac.createBufferSource()
  const buffer = ac.createBuffer(1, ac.sampleRate * 1.7, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  noise.buffer = buffer
  const filter = ac.createBiquadFilter()
  filter.type = "bandpass"
  filter.Q.value = 1.4
  filter.frequency.setValueAtTime(1500, t)
  filter.frequency.exponentialRampToValueAtTime(240, t + 0.62)
  filter.frequency.exponentialRampToValueAtTime(900, t + 1.6)
  const amp = ac.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.exponentialRampToValueAtTime(0.09, t + 0.45)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 1.65)
  noise.connect(filter).connect(amp).connect(ac.destination)
  noise.start(t)
  ping(ac, t + 0.6, 62, 0.28, 0.4)
}

/** A caught drop. `streak` walks up a pentatonic scale, so a good run sounds like one. */
export function playDrop(streak: number) {
  const ac = audio()
  if (!ac) return
  const step = [0, 2, 4, 7, 9][streak % 5] + 12 * Math.min(2, Math.floor(streak / 5))
  ping(ac, ac.currentTime, 523.25 * 2 ** (step / 12), 0.05, 0.22)
}

/** Something hard and dirty hit it. */
export function playThud() {
  const ac = audio()
  if (ac) ping(ac, ac.currentTime, 92, 0.22, 0.25)
}
