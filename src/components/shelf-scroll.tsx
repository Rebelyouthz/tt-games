"use client"

import { LoopVideo } from "@/components/media"
import { onLenis } from "@/lib/scroll"
import Image from "next/image"
import Link from "next/link"
import { useLayoutEffect, useRef } from "react"

export type ShelfCard = {
  id: string
  chapter: string
  title: string
  kicker: string
  tagline: string
  href: string
  accent: string
  meta: string[]
  loop?: string
  still?: string
}

/**
 * Pinned horizontal shelf. Without JavaScript (or on small screens, or with
 * reduced motion) it is a plain scroll-snap strip / vertical stack; on wide
 * screens GSAP pins the section and maps vertical scroll to the track.
 */
export function ShelfScroll({ items }: { items: ShelfCard[] }) {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  // A layout effect, because GSAP wraps the pinned section in a spacer: that has to be undone
  // before React removes the section on a page change, not after.
  useLayoutEffect(() => {
    let cleanup = () => {}
    let cancelled = false
    void (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      if (cancelled || !section.current || !track.current) return
      gsap.registerPlugin(ScrollTrigger)
      const off = onLenis((lenis) => lenis.on("scroll", ScrollTrigger.update))
      const mm = gsap.matchMedia()
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!
        section.current!.dataset.pinned = "true"
        const distance = () => el.scrollWidth - window.innerWidth
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            pin: true,
            scrub: 0.7,
            start: "top top",
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => bar.current?.style.setProperty("transform", `scaleX(${self.progress})`),
          },
        })
        el.querySelectorAll<HTMLElement>("[data-parallax]").forEach((media) => {
          gsap.fromTo(
            media,
            { xPercent: -7 },
            {
              xPercent: 7,
              ease: "none",
              scrollTrigger: { trigger: media.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
            },
          )
        })
        el.querySelectorAll<HTMLElement>("[data-rise]").forEach((text) => {
          gsap.from(text, {
            y: 60,
            opacity: 0,
            ease: "power3.out",
            scrollTrigger: { trigger: text, containerAnimation: tween, start: "left 85%", end: "left 45%", scrub: 0.6 },
          })
        })
        return () => {
          delete section.current?.dataset.pinned
        }
      })
      cleanup = () => {
        mm.revert()
        off()
      }
    })()
    return () => {
      cancelled = true
      cleanup()
    }
  }, [])

  return (
    <section ref={section} aria-labelledby="shelf-title" className="group/shelf relative overflow-hidden lg:motion-safe:h-[100svh]">
      <div
        ref={track}
        className="flex flex-col gap-6 px-[var(--gutter)] py-20 lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:flex-row lg:motion-safe:items-stretch lg:motion-safe:gap-8 lg:motion-safe:py-[calc(var(--header-h)+2rem)] lg:motion-safe:pb-14 lg:motion-safe:will-change-transform"
      >
        <header className="flex shrink-0 flex-col justify-end gap-6 lg:max-w-3xl lg:motion-safe:w-[34vw] lg:motion-safe:pr-8">
          <p className="kicker">The shelf</p>
          <h2 id="shelf-title" className="title-lg">
            Six worlds,
            <br />
            <span className="italic-serif text-gold">one night shift.</span>
          </h2>
          <p className="lede text-muted">
            A pixel-art epic about stolen memories, a co-op brawler about a family invoice, a drop of water rebuilt in five engines, a mother nine minutes late, a slime in free fall, and a pawn that fell off the board.
          </p>
          <p className="kicker hidden text-dim lg:motion-safe:block">Scroll →</p>
        </header>
        {items.map((item, i) => (
          <article
            key={item.id}
            className="relative isolate flex min-h-[78svh] shrink-0 overflow-hidden border border-[var(--line)] lg:motion-safe:min-h-0 lg:motion-safe:w-[min(72vw,1180px)]"
            style={{ ["--accent" as string]: item.accent }}
          >
            <div className="absolute inset-0 -z-10 overflow-hidden">
              <div data-parallax className="absolute -inset-x-[8%] inset-y-0">
                {item.loop ? (
                  <LoopVideo base={item.loop} label={`${item.title} gameplay`} />
                ) : item.still ? (
                  <Image src={item.still} alt="" fill sizes="(min-width: 1024px) 72vw, 100vw" className="object-cover" />
                ) : null}
              </div>
              <div className="scrim-left absolute inset-0" />
            </div>
            <div data-rise className="mt-auto flex w-full flex-col gap-5 p-6 md:p-10 lg:max-w-[62%] lg:p-14">
              <p className="flex items-center gap-4">
                <span className="font-[family-name:var(--font-display)] text-6xl leading-none font-semibold text-transparent italic [-webkit-text-stroke:1px_var(--accent)] md:text-8xl">
                  {item.chapter}
                </span>
                <span className="kicker" style={{ color: item.accent }}>
                  {item.kicker}
                </span>
              </p>
              <h3 className="title-md">{item.title}</h3>
              <p className="italic-serif text-xl text-paper/90 md:text-2xl">{item.tagline}</p>
              <ul className="flex flex-wrap gap-2">
                {item.meta.map((m) => (
                  <li key={m} className="chip bg-black/30 backdrop-blur">
                    {m}
                  </li>
                ))}
              </ul>
              <div>
                <Link href={item.href} className="btn bg-black/30 backdrop-blur">
                  Enter {item.title} <span className="arrow" aria-hidden>→</span>
                </Link>
              </div>
            </div>
            <span className="absolute top-6 right-6 kicker text-paper/60">
              {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </span>
          </article>
        ))}
      </div>
      <div className="absolute inset-x-[var(--gutter)] bottom-6 hidden h-px bg-[var(--line)] group-data-[pinned=true]/shelf:block" aria-hidden>
        <div ref={bar} className="h-full origin-left scale-x-0 bg-gold" />
      </div>
    </section>
  )
}
