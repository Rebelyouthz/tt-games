"use client"

import "lenis/dist/lenis.css"
import { StudioProvider, useStudio } from "@/components/studio"
import { TuffieSprite } from "@/components/sprite"
import { LoopVideo } from "@/components/media"
import { barks } from "@/data/catalog"
import { channel } from "@/data/waterdrop"
import { isMuted, playClick, setMuted, subscribeMuted } from "@/lib/audio"
import { questFlags } from "@/lib/model"
import { applyMotion, setMotionPaused, useMotionPaused } from "@/lib/motion"
import { startSmoothScroll, stopSmoothScroll } from "@/lib/scroll"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, ViewTransition } from "react"

type Preview = { kind: "loop"; base: string } | { kind: "image"; src: string }
type NavItem = { href: string; label: string; short?: string; preview?: Preview; note?: string }

const primary: NavItem[] = [
  { href: "/", label: "Home", preview: { kind: "image", src: "/media/comic/crate-12.jpg" }, note: "The studio, the reel and the shelf" },
  { href: "/games", label: "Games", preview: { kind: "loop", base: "/media/loops/unremembered" }, note: "Unremembered, HnT, Överlev" },
  { href: "/games/waterdrop", label: "Waterdrop Survivor", short: "Waterdrop", preview: { kind: "image", src: "/media/waterdrop/poster.webp" }, note: "Every build, first to last" },
  { href: "/reel", label: "Showreel", short: "Reel", preview: { kind: "loop", base: "/media/loops/hnt" }, note: "Films cut from the games" },
  { href: "/roadmap", label: "Roadmap", preview: { kind: "loop", base: "/media/loops/remnant" }, note: "What is done, and what is next" },
  { href: "/studio", label: "Studio", preview: { kind: "image", src: "/brand/tt-logo.webp" }, note: "About TimmieTooth Games" },
]

const github = "https://github.com/Rebelyouthz"

function isCurrent(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`)
}

/* ───────────── Intro curtain: CSS-only, once per session, skipped for reduced motion ───────────── */

function Intro() {
  const [gone, setGone] = useState(false)
  useEffect(() => {
    // Already played this session, or reduced motion: the CSS keeps the curtain hidden.
    if (document.documentElement.dataset.intro === "seen" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const done = () => {
      try {
        sessionStorage.setItem("tt-intro", "1")
      } catch {}
      document.documentElement.dataset.intro = "seen"
      setGone(true)
    }
    const timer = window.setTimeout(done, 2600)
    window.addEventListener("keydown", done, { once: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("keydown", done)
    }
  }, [])
  if (gone) return null
  return (
    <div
      className="intro"
      aria-hidden
      onClick={() => {
        document.documentElement.dataset.intro = "seen"
        setGone(true)
      }}
    >
      <div className="text-center">
        <picture>
          <source srcSet="/brand/tt-logo.avif" type="image/avif" />
          <img src="/brand/tt-logo.webp" alt="" width={1400} height={939} className="intro-logo mx-auto h-auto" fetchPriority="high" />
        </picture>
        <div className="intro-line" />
      </div>
    </div>
  )
}

/* ───────────── Lantern: a warm light that follows a fine pointer ───────────── */

function Lantern() {
  const ref = useRef<HTMLDivElement>(null)
  const paused = useMotionPaused()
  useEffect(() => {
    const el = ref.current
    if (!el || paused || !window.matchMedia("(pointer: fine)").matches) return
    let x = innerWidth / 2
    let y = innerHeight / 2
    let tx = x
    let ty = y
    let raf = 0
    const tick = () => {
      x += (tx - x) * 0.14
      y += (ty - y) * 0.14
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0
    }
    const move = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      el.dataset.on = "true"
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const leave = () => (el.dataset.on = "false")
    window.addEventListener("pointermove", move, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", move)
      document.documentElement.removeEventListener("pointerleave", leave)
      el.dataset.on = "false"
    }
  }, [paused])
  return <div ref={ref} className="lantern" aria-hidden data-on="false" />
}

/* ───────────── Full-screen menu: a native modal dialog ───────────── */

function MenuDialog({ dialog, nav }: { dialog: React.RefObject<HTMLDialogElement | null>; nav: NavItem[] }) {
  const path = usePathname()
  const [hover, setHover] = useState(0)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    const onClose = () => setOpen(false)
    const observer = new MutationObserver(() => setOpen(el.open))
    observer.observe(el, { attributes: true, attributeFilter: ["open"] })
    el.addEventListener("close", onClose)
    return () => {
      observer.disconnect()
      el.removeEventListener("close", onClose)
    }
  }, [dialog])
  const close = () => {
    playClick()
    dialog.current?.close()
  }
  const preview = primary[hover]?.preview
  return (
    <dialog ref={dialog} className="menu" aria-labelledby="menu-title" data-lenis-prevent>
      <div className="flex h-full flex-col overflow-y-auto">
        <div className="wrap flex h-[var(--header-h)] shrink-0 items-center justify-between">
          <p id="menu-title" className="kicker">Menu</p>
          <form method="dialog">
            <button className="btn" autoFocus>
              Close <span aria-hidden>✕</span>
            </button>
          </form>
        </div>
        <div className="wrap grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.25fr_1fr]">
          <nav aria-label="Primary">
            <ul>
              {primary.map((item, i) => (
                <li key={item.href} style={{ ["--i" as string]: i }}>
                  <Link
                    href={item.href}
                    className="menu-link"
                    aria-current={isCurrent(path, item.href) ? "page" : undefined}
                    onPointerEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onClick={close}
                  >
                    <span className="num" aria-hidden>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden lg:block" aria-hidden>
            <div className="frame aspect-[4/5] w-full">
              {open && preview?.kind === "loop" ? <LoopVideo key={preview.base} base={preview.base} eager /> : null}
              {open && preview?.kind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={preview.src} src={preview.src} alt="" className={`absolute inset-0 h-full w-full ${preview.src.includes("logo") ? "object-contain p-10" : "object-cover"}`} />
              ) : null}
              <div className="absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/85 to-transparent p-6">
                <p className="kicker">{String(hover + 1).padStart(2, "0")}</p>
                <p className="mt-2 text-lg text-paper">{primary[hover]?.note}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="wrap flex shrink-0 flex-wrap items-end justify-between gap-6 border-t border-[var(--line)] py-6">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="nav-link" aria-current={isCurrent(path, item.href) ? "page" : undefined} onClick={close}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="flex gap-6">
            <li>
              <a className="nav-link" href={channel.url} target="_blank" rel="noreferrer">
                YouTube ↗
              </a>
            </li>
            <li>
              <a className="nav-link" href={github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            </li>
          </ul>
        </div>
      </div>
    </dialog>
  )
}

/* ───────────── Header ───────────── */

function IconButton({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      className="grid size-10 place-items-center border border-transparent text-muted transition-colors hover:border-[var(--line)] hover:text-paper"
    >
      {children}
    </button>
  )
}

function Header({ onMenu }: { onMenu: () => void }) {
  const path = usePathname()
  const paused = useMotionPaused()
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => true)
  return (
    <header className="site-header">
      <div className="wrap flex h-full items-center gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="TT Games, home" onClick={() => playClick()}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/tt-logo-small.webp" alt="" width={320} height={215} className="h-9 w-auto md:h-10" />
        </Link>
        <nav aria-label="Main" className="hidden flex-1 justify-center md:flex">
          <ul className="flex gap-7">
            {primary.slice(1).map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="nav-link" aria-current={isCurrent(path, item.href) ? "page" : undefined} onClick={() => playClick()}>
                  {item.short ?? item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <IconButton label={paused ? "Play motion" : "Pause motion"} pressed={paused} onClick={() => setMotionPaused(!paused)}>
            {paused ? (
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                <path d="M7 4.5v15l12-7.5z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
              </svg>
            )}
          </IconButton>
          <IconButton
            label={muted ? "Sound off" : "Sound on"}
            pressed={!muted}
            onClick={() => {
              const next = !muted
              setMuted(next)
              if (!next) playClick()
            }}
          >
            <svg viewBox="0 0 24 24" className="size-[1.1rem] fill-none stroke-current" strokeWidth="1.6" aria-hidden>
              <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none" />
              {muted ? <path d="M16 9.5l5 5m0-5l-5 5" /> : <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />}
            </svg>
          </IconButton>
          <button type="button" className="btn ml-2 min-h-10 px-4 py-2" onClick={onMenu} aria-haspopup="dialog">
            <span className="flex w-4 flex-col gap-[5px]" aria-hidden>
              <span className="h-px w-full bg-current" />
              <span className="h-px w-2/3 bg-current" />
            </span>
            Menu
          </button>
        </div>
      </div>
    </header>
  )
}

/* ───────────── Footer ───────────── */

function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-[var(--line)]">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/tt-logo-small.webp" alt="TT Games, TimmieTooth Games" width={320} height={215} loading="lazy" className="h-20 w-auto" />
          <p className="max-w-xs text-sm text-muted">Forgotten heroes, furious families and one very small drop. Made by TimmieTooth Games.</p>
        </div>
        <div>
          <p className="kicker mb-4">Games</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/games/unremembered" className="hover:text-paper">Unremembered</Link></li>
            <li><Link href="/games/hnt" className="hover:text-paper">HnT</Link></li>
            <li><Link href="/games/waterdrop" className="hover:text-paper">Waterdrop Survivor</Link></li>
            <li><Link href="/games/overlev" className="hover:text-paper">Överlev</Link></li>
          </ul>
        </div>
        <div>
          <p className="kicker mb-4">Studio</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/reel" className="hover:text-paper">Showreel</Link></li>
            <li><Link href="/roadmap" className="hover:text-paper">Roadmap</Link></li>
            <li><Link href="/studio" className="hover:text-paper">About</Link></li>
            <li><Link href="/teaser" className="hover:text-paper">Shelf</Link></li>
            <li><Link href="/apps" className="hover:text-paper">Applications</Link></li>
          </ul>
        </div>
        <div>
          <p className="kicker mb-4">Follow</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><a href={channel.url} target="_blank" rel="noreferrer" className="hover:text-paper">YouTube {channel.handle} ↗</a></li>
            <li><a href={github} target="_blank" rel="noreferrer" className="hover:text-paper">GitHub ↗</a></li>
            <li><Link href="/wall" className="hover:text-paper">The wall</Link></li>
            <li><Link href="/account" className="hover:text-paper">Account</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-4 border-t border-[var(--line)] py-6 text-xs text-dim">
        <span className="mono">© 2026 TimmieTooth Games</span>
        <span className="mono">Made at night. Cut from real captures.</span>
      </div>
      <p aria-hidden className="pointer-events-none -mb-[0.18em] text-center font-[family-name:var(--font-display)] text-[clamp(5rem,2rem+16vw,19rem)] leading-[0.8] font-semibold tracking-[-0.06em] text-[oklch(0.2_0.012_62)] select-none">
        TT&nbsp;Games
      </p>
    </footer>
  )
}

/* ───────────── Tuffie, the den pet in the corner ───────────── */

function Corner() {
  const { profile, pet, jump, look } = useStudio()
  const path = usePathname()
  const [line, setLine] = useState("")
  const [idle, setIdle] = useState(false)
  const [clock, setClock] = useState(0)
  const last = useRef("")
  const tag = useMemo(() => {
    if (!pet) return "default"
    if (pet.stage === "egg") {
      const flags = profile ? questFlags(profile) : null
      const soon = flags ? Object.values(flags).filter(Boolean).length >= 3 || clock > pet.hatchAt - 60 * 60 * 1000 : false
      return soon ? "hatch_soon" : "egg"
    }
    if (pet.hunger < 20) return "hunger_low"
    if (pet.mood < 20) return "mood_low"
    if (pet.energy <= 0 && pet.stage !== "newborn") return "energy_empty"
    if (path.startsWith("/games/waterdrop")) return "game_waterdrop"
    if (path.includes("/hnt")) return "game_hnt"
    if (path.includes("/unremembered")) return "game_unremembered"
    if (path.startsWith("/shop")) return "shop"
    if (path.startsWith("/roadmap")) return "roadmap"
    if (path.startsWith("/wall")) return "wall"
    if (path.startsWith("/tuffie/breed")) return "breed_ready"
    if (idle) return "idle"
    return "default"
  }, [clock, idle, path, pet, profile])

  useEffect(() => {
    const pool = barks.filter((bark) => bark.tag === tag)
    const choices = pool.filter((bark) => bark.id !== last.current)
    const from = choices.length ? choices : pool
    const pick = from[Math.floor(Math.random() * Math.max(1, from.length))]
    if (!pick) return
    last.current = pick.id
    setLine(pick.text)
  }, [tag, jump])

  // Minute clock for "hatch soon"; reading Date.now() during render would be impure.
  useEffect(() => {
    const tick = () => setClock(Date.now())
    const first = window.setTimeout(tick, 0)
    const timer = window.setInterval(tick, 60000)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    let timer = window.setTimeout(() => setIdle(true), 60000)
    const wake = () => {
      setIdle(false)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setIdle(true), 60000)
    }
    window.addEventListener("pointermove", wake)
    return () => {
      window.removeEventListener("pointermove", wake)
      window.clearTimeout(timer)
    }
  }, [])

  if (!profile || !pet) return null
  return (
    <Link
      href="/tuffie"
      className={`fixed right-4 bottom-4 z-40 w-28 ${profile?.look?.pose === "hop" ? "jump" : ""}`}
      style={{ transform: `rotate(${look * 16 + (profile?.look?.pose === "lean" ? -10 : 0)}deg)` }}
      onClick={() => playClick()}
    >
      {line ? <span className="plate mb-2 block px-2 py-1 text-center text-xs">{line}</span> : null}
      {/* Re-keyed on every jump so the CSS hop replays without extra state. */}
      <span key={jump} className={jump ? "jump block" : "block"}>
        <TuffieSprite pet={pet} sleeping={idle} />
      </span>
    </Link>
  )
}

/* ───────────── Frame ───────────── */

/** Pages that lay out their own full-bleed sections; the rest get the standard column. */
const cinematic = (path: string) => path === "/" || ["/games", "/reel", "/roadmap", "/studio"].some((p) => path === p || path.startsWith(`${p}/`))

function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const { profile, owner } = useStudio()
  const paused = useMotionPaused()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => applyMotion(paused), [paused])

  useEffect(() => {
    void startSmoothScroll()
    return () => stopSmoothScroll()
  }, [])

  const secondary: NavItem[] = [
    { href: "/teaser", label: "Shelf" },
    { href: "/apps", label: "Applications" },
    { href: "/wall", label: "Wall" },
    ...(profile
      ? [
          { href: "/tuffie", label: "Den" },
          { href: "/shop", label: "Shop" },
          { href: "/inbox", label: "Inbox" },
          { href: "/account", label: "Account" },
        ]
      : [{ href: "/login", label: "Sign in" }]),
    ...(owner ? [{ href: "/desk", label: "Desk" }] : []),
  ]

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Intro />
      <Header
        onMenu={() => {
          playClick()
          dialog.current?.showModal()
        }}
      />
      <MenuDialog dialog={dialog} nav={secondary} />
      <ViewTransition key={path} enter="page" exit="page" default="none">
        <main id="main" tabIndex={-1} className="min-h-[70vh] outline-none">
          {cinematic(path) ? children : <div className="wrap pt-[calc(var(--header-h)+3rem)] pb-10">{children}</div>}
        </main>
      </ViewTransition>
      <Footer />
      <Corner />
      <Lantern />
      <div className="grain" aria-hidden />
    </>
  )
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <StudioProvider>
      <Frame>{children}</Frame>
    </StudioProvider>
  )
}
