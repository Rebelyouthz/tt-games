"use client"

import { asset } from "@/lib/asset"
import "lenis/dist/lenis.css"
import { MoltenCursor } from "@/components/fx"
import { AccessDialog } from "@/components/access"
import { PagePour } from "@/components/pour"
import { Companion, InboxLink } from "@/components/companion"
import { entries } from "@/data/catalog"
import { channel } from "@/data/waterdrop"
import { isMuted, playClick, setMuted, subscribeMuted } from "@/lib/audio"
import { applyMotion, setMotionPaused, useMotionPaused } from "@/lib/motion"
import { startSmoothScroll, stopSmoothScroll } from "@/lib/scroll"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

type NavItem = { href: string; label: string; short?: string }

const primary: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/games", label: "Games" },
  { href: "/games/waterdrop", label: "Waterdrop Survivor", short: "Waterdrop" },
  { href: "/reel", label: "Trailers", short: "Trailers" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/studio", label: "Studio" },
]

/** Every TT Games title, dealt as cards in the menu. */
const deck = [
  { id: "unremembered", href: "/games/unremembered", art: "/media/unremembered-title.jpg" },
  { id: "hnt", href: "/games/hnt", art: "/media/hnt-hideout.jpg" },
  { id: "core", href: "/games/waterdrop", art: "/media/waterdrop/poster.webp" },
  { id: "zero-point", href: "/games/zero-point", art: "/media/loops/zero-point.webp" },
  { id: "abyssal-slime", href: "/games/abyssal-slime", art: "/media/loops/abyssal-slime.webp" },
  { id: "overlev", href: "/games/overlev", art: "/media/loops/overlev-swarm.webp" },
].flatMap((card) => {
  const entry = entries.find((e) => e.id === card.id)
  return entry ? [{ ...card, title: entry.title, chapter: entry.chapter ?? "", accent: entry.accent }] : []
})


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

/* ───────────── Full-screen menu: a native modal dialog under a molten curtain ───────────── */

function MenuDialog({ dialog, nav }: { dialog: React.RefObject<HTMLDialogElement | null>; nav: NavItem[] }) {
  const path = usePathname()
  // When the page pour takes the click, it closes the menu itself once the screen is covered.
  const close = (e: React.MouseEvent) => {
    playClick()
    if (!e.defaultPrevented) dialog.current?.close()
  }
  return (
    <dialog ref={dialog} className="menu" aria-labelledby="menu-title" data-lenis-prevent>
      <div className="menu-curtain" data-layer="blood" aria-hidden />
      <div className="menu-curtain" data-layer="ink" aria-hidden />
      <div className="menu-body flex flex-col overflow-y-auto">
        <div className="wrap flex h-[var(--header-h)] shrink-0 items-center justify-between">
          <p id="menu-title" className="kicker">
            TT Games · Menu
          </p>
          <form method="dialog">
            <button className="btn" autoFocus>
              Close <span aria-hidden>✕</span>
            </button>
          </form>
        </div>
        <div className="wrap grid flex-1 content-center items-center gap-10 py-8 lg:grid-cols-[1.1fr_1fr]">
          <nav aria-label="Primary">
            <ul>
              {primary.map((item, i) => (
                <li key={item.href} style={{ ["--i" as string]: i }}>
                  <Link href={item.href} className="menu-link" aria-current={isCurrent(path, item.href) ? "page" : undefined} onClick={close}>
                    <span className="num" aria-hidden>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="gem" aria-hidden />
                    <span className="label">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <section aria-labelledby="deck-title">
            <h2 id="deck-title" className="kicker mb-5 lg:sr-only">
              The games
            </h2>
            <ul className="fan" style={{ ["--n" as string]: deck.length }}>
              {deck.map((card, i) => (
                <li key={card.id}>
                  <Link
                    href={card.href}
                    className="fan-card"
                    data-cursor="Enter"
                    style={{ ["--i" as string]: i, ["--accent" as string]: card.accent }}
                    onClick={close}
                  >
                    <Image src={card.art} alt="" fill sizes="(min-width: 1024px) 16rem, 56vw" className="object-cover" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10" />
                    <span className="fan-gem" aria-hidden />
                    <span className="absolute inset-x-0 bottom-0 p-4">
                      <span aria-hidden className="block font-[family-name:var(--font-display)] text-5xl leading-none font-semibold text-transparent italic [-webkit-text-stroke:1px_var(--accent)]">
                        {card.chapter}
                      </span>
                      <span className="mt-2 block font-[family-name:var(--font-display)] text-2xl leading-tight text-paper">{card.title}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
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
          <img src={asset("/brand/tt-logo-small.webp")} alt="" width={320} height={215} className="h-9 w-auto md:h-10" />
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
            <li><Link href="/games/unremembered" className="hover:text-paper">Unremembered</Link></li>
            <li><Link href="/games/hnt" className="hover:text-paper">HnT</Link></li>
            <li><Link href="/games/waterdrop" className="hover:text-paper">Waterdrop Survivor</Link></li>
            <li><Link href="/games/zero-point" className="hover:text-paper">Zero Point: Recalled</Link></li>
            <li><Link href="/games/abyssal-slime" className="hover:text-paper">Abyssal Slime</Link></li>
            <li><Link href="/games/overlev" className="hover:text-paper">Överlev</Link></li>
          </ul>
        </div>
        <div>
          <p className="kicker mb-4">Studio</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/reel" className="hover:text-paper">Trailers</Link></li>
            <li><Link href="/roadmap" className="hover:text-paper">Roadmap</Link></li>
            <li><Link href="/studio" className="hover:text-paper">About</Link></li>
            <li><Link href="/teaser" className="hover:text-paper">Shelf</Link></li>
            <li><Link href="/apps" className="hover:text-paper">Applications</Link></li>
            <li><Link href="/press" className="hover:text-paper">Press kit</Link></li>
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
      <p aria-hidden className="pointer-events-none -mb-[0.18em] text-center font-[family-name:var(--font-display)] text-[clamp(5rem,2rem+16vw,19rem)] leading-[0.8] font-semibold tracking-[-0.06em] text-[oklch(0.2_0.012_62)] select-none">
        TT&nbsp;Games
      </p>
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

  useEffect(() => applyMotion(paused), [paused])

  useEffect(() => {
    void startSmoothScroll()
    return () => stopSmoothScroll()
  }, [])

  const secondary: NavItem[] = [
    { href: "/tuffie", label: "Your Tuffie" },
    { href: "/inbox", label: "Inbox" },
    { href: "/teaser", label: "Shelf" },
    { href: "/apps", label: "Applications" },
    { href: "/press", label: "Press kit" },
  ]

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
      />
      <MenuDialog dialog={dialog} nav={secondary} />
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
