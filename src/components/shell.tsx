"use client"

import { asset } from "@/lib/asset"
import "lenis/dist/lenis.css"
import { MoltenCursor } from "@/components/fx"
import { AccessDialog } from "@/components/access"
import { Blades } from "@/components/blades"
import { JumpBox } from "@/components/jump"
import { PagePour } from "@/components/pour"
import { Companion, InboxLink } from "@/components/companion"
import { games } from "@/data/games"
import { gameBlades, studioBlades } from "@/data/pages"
import { channel } from "@/data/waterdrop"
import { isMuted, playClick, setMuted, subscribeMuted } from "@/lib/audio"
import { applyMotion, setMotionPaused, useMotionPaused } from "@/lib/motion"
import { startSmoothScroll, stopSmoothScroll } from "@/lib/scroll"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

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
          <source srcSet={asset("/brand/tt-logo.avif")} type="image/avif" />
          <img src={asset("/brand/tt-logo.webp")} alt="" width={1400} height={939} className="intro-logo mx-auto h-auto" fetchPriority="high" />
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

/* ───────────── Full-screen menu: every game as a slice, every other page under it ───────────── */

function MenuDialog({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const path = usePathname()
  // When the page pour takes the click, it closes the menu itself once the screen is covered.
  const close = (e: React.MouseEvent) => {
    if (!e.defaultPrevented) dialog.current?.close()
  }
  const rest = [{ id: "home", href: "/", title: "Home", note: "The hand of cards" }, { id: "reel", href: "/reel", title: "Trailers", note: "One film per game" }, ...studioBlades]
  return (
    <dialog ref={dialog} className="menu" aria-label="Menu" data-lenis-prevent>
      <div className="menu-curtain" data-layer="blood" aria-hidden />
      <div className="menu-curtain" data-layer="ink" aria-hidden />
      <div className="menu-body">
        <div className="wrap flex h-[var(--header-h)] items-center justify-between">
          <p className="kicker">The games</p>
          <form method="dialog">
            <button className="btn min-h-10 px-4 py-2" autoFocus>
              Close <span aria-hidden>✕</span>
            </button>
          </form>
        </div>
        <Blades items={gameBlades} label="Games" current={(h) => isCurrent(path, h)} onPick={close} />
        <nav aria-label="Pages" className="wrap menu-pages">
          <ul>
            {rest.map((item, i) => (
              <li key={item.id} style={{ ["--i" as string]: i }}>
                <Link
                  href={item.href}
                  aria-current={isCurrent(path, item.href) ? "page" : undefined}
                  onClick={(e) => {
                    playClick()
                    close(e)
                  }}
                >
                  <span className="menu-page">{item.title}</span>
                  <span className="menu-note">{item.note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </dialog>
  )
}

/* ───────────── Dropdown: a row of slices that falls out of the header ───────────── */

function Drop({ id, label, items, active }: { id: string; label: string; items: React.ComponentProps<typeof Blades>["items"]; active: boolean }) {
  const path = usePathname()
  const panel = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const openedAt = useRef(0)

  const plan = (e: React.PointerEvent, open: boolean, wait: number) => {
    if (e.pointerType !== "mouse") return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const el = panel.current
      if (!el || el.matches(":popover-open") === open) return
      if (open) openedAt.current = performance.now()
      el.togglePopover(open)
    }, wait)
  }
  useEffect(() => {
    panel.current?.hidePopover?.()
    return () => window.clearTimeout(timer.current)
  }, [path])

  return (
    <li>
      <button
        type="button"
        className="nav-link nav-drop"
        popoverTarget={id}
        data-active={active || undefined}
        onPointerEnter={(e) => plan(e, true, 110)}
        onPointerLeave={(e) => plan(e, false, 280)}
        // Hovering already opened it: the click that follows must not shut it again.
        onClick={(e) => performance.now() - openedAt.current < 700 && e.preventDefault()}
      >
        {label}
        <i aria-hidden />
      </button>
      <div ref={panel} id={id} popover="auto" className="drop" onPointerEnter={(e) => plan(e, true, 0)} onPointerLeave={(e) => plan(e, false, 280)}>
        <Blades items={items} label={label} current={(h) => isCurrent(path, h)} onPick={(e) => !e.defaultPrevented && panel.current?.hidePopover()} />
      </div>
    </li>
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
      className="grid size-10 place-items-center text-muted transition-colors hover:text-paper max-sm:hidden"
    >
      {children}
    </button>
  )
}

function Header({ onMenu, onJump }: { onMenu: () => void; onJump: () => void }) {
  const path = usePathname()
  const paused = useMotionPaused()
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => true)
  return (
    <header className="site-header">
      <div className="wrap flex h-full items-center gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="TT Games, home" onClick={() => playClick()}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/brand/tt-logo-small.webp")} alt="" width={320} height={215} className="h-9 w-auto md:h-10" />
        </Link>
        <nav aria-label="Main" className="hidden flex-1 justify-center md:flex">
          <ul className="flex items-center gap-8">
            <Drop id="drop-games" label="Games" items={gameBlades} active={isCurrent(path, "/games")} />
            <li>
              <Link href="/reel" className="nav-link" aria-current={isCurrent(path, "/reel") ? "page" : undefined} onClick={() => playClick()}>
                Trailers
              </Link>
            </li>
            <Drop id="drop-studio" label="Studio" items={studioBlades} active={studioBlades.some((b) => isCurrent(path, b.href))} />
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button type="button" className="jump-open" onClick={onJump} aria-label="Jump to a page" aria-haspopup="dialog">
            <svg viewBox="0 0 24 24" className="size-[1.05rem] fill-none stroke-current" strokeWidth="1.8" aria-hidden>
              <circle cx="10.5" cy="10.5" r="6" />
              <path d="m15 15 5 5" />
            </svg>
          </button>
          <InboxLink />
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
          <img src={asset("/brand/tt-logo-small.webp")} alt="TT Games, TimmieTooth Games" width={320} height={215} loading="lazy" className="h-20 w-auto" />
          <p className="max-w-xs text-sm text-muted">Forgotten heroes, furious families and one very small drop. Made by TimmieTooth Games.</p>
        </div>
        <div>
          <p className="kicker mb-4">Games</p>
          <ul className="space-y-2 text-sm text-muted">
            {games.map((g) => (
              <li key={g.id}>
                <Link href={g.href} className="hover:text-paper">
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="kicker mb-4">Studio</p>
          <ul className="space-y-2 text-sm text-muted">
            <li>
              <Link href="/reel" className="hover:text-paper">
                Trailers
              </Link>
            </li>
            {studioBlades
              .filter((b) => b.id !== "tuffie" && b.id !== "inbox")
              .map((b) => (
                <li key={b.id}>
                  <Link href={b.href} className="hover:text-paper">
                    {b.title}
                  </Link>
                </li>
              ))}
            <li>
              <Link href="/apps" className="hover:text-paper">
                Applications
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="kicker mb-4">Follow</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><a href={channel.url} target="_blank" rel="noreferrer" className="hover:text-paper">YouTube {channel.handle} ↗</a></li>
            <li><Link href="/inbox" className="hover:text-paper">Inbox</Link></li>
            <li><Link href="/tuffie" className="hover:text-paper">Your Tuffie</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-4 border-t border-[var(--line)] py-6 text-xs text-dim">
        <span className="mono">© 2026 TimmieTooth Games</span>
        <span className="mono">Made at night. Cut from real captures.</span>
      </div>
    </footer>
  )
}

/* ───────────── Frame ───────────── */

/** Pages that lay out their own full-bleed sections; the rest get the standard column. */
const cinematic = (path: string) => path === "/" || ["/games", "/reel", "/roadmap", "/studio", "/tuffie", "/inbox", "/press"].some((p) => path === p || path.startsWith(`${p}/`))

function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const paused = useMotionPaused()
  const dialog = useRef<HTMLDialogElement>(null)
  const jump = useRef<HTMLDialogElement>(null)

  useEffect(() => applyMotion(paused), [paused])

  useEffect(() => {
    void startSmoothScroll()
    return () => stopSmoothScroll()
  }, [])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Intro />
      <MoltenCursor />
      <PagePour />
      <Header
        onMenu={() => {
          playClick()
          dialog.current?.showModal()
        }}
        onJump={() => {
          playClick()
          jump.current?.showModal()
        }}
      />
      <MenuDialog dialog={dialog} />
      <JumpBox dialog={jump} />
      <main id="main" tabIndex={-1} className="min-h-[70vh] outline-none">
        {cinematic(path) ? children : <div className="wrap pt-[calc(var(--header-h)+3rem)] pb-10">{children}</div>}
      </main>
      <Footer />
      <Companion />
      <AccessDialog />
      <Lantern />
      <div className="grain" aria-hidden />
    </>
  )
}

export function Shell({ children }: { children: React.ReactNode }) {
  return <Frame>{children}</Frame>
}
