"use client"

import { Film } from "@/components/media"
import { crate } from "@/data/comic"
import { cn } from "@/components/ui"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

/**
 * Scrollytelling for Unremembered's opening comic: a sticky stage on wide
 * screens crossfades panels as each caption reaches the middle of the
 * viewport (IntersectionObserver). On small screens every caption carries
 * its own panel inline.
 */
export function CrateStory() {
  const [active, setActive] = useState(0)
  const steps = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
      },
      { rootMargin: "-45% 0px -45% 0px" },
    )
    steps.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <section aria-labelledby="crate-title" className="section relative">
      <div className="wrap">
        <div className="mb-16 grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="kicker">Unremembered · Opening comic</p>
            <h2 id="crate-title" className="title-lg mt-5">
              Once Upon
              <br />
              <span className="italic-serif text-gold">a Crate</span>
            </h2>
          </div>
          <p className="lede text-muted">
            Twelve painted panels open the game: a resistance cell, a stolen register, a memory wipe called Stage Four, and the sea giving back what the Order had written off. Scroll through it, or watch the motion comic.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="hidden lg:block">
            <div className="sticky top-[calc(var(--header-h)+2rem)]">
              <div className="frame aspect-[752/496] w-full">
                {crate.map((panel, i) => (
                  <Image
                    key={panel.src}
                    src={panel.src}
                    alt={i === active ? panel.alt : ""}
                    aria-hidden={i === active ? undefined : true}
                    fill
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    loading={i < 2 ? "eager" : "lazy"}
                    className={cn(
                      "object-cover transition-[opacity,transform] duration-[1100ms] ease-[var(--ease-out)]",
                      i === active ? "scale-100 opacity-100" : "scale-[1.045] opacity-0",
                    )}
                  />
                ))}
              </div>
              <div className="mt-4 flex items-center gap-1.5" aria-hidden>
                {crate.map((panel, i) => (
                  <span key={panel.src} className={cn("h-0.5 flex-1 transition-colors duration-500", i <= active ? "bg-gold" : "bg-[var(--line)]")} />
                ))}
              </div>
            </div>
          </div>

          <ol className="space-y-10 lg:space-y-0">
            {crate.map((panel, i) => (
              <li
                key={panel.src}
                ref={(el) => {
                  steps.current[i] = el
                }}
                data-index={i}
                className={cn("transition-opacity duration-500 lg:flex lg:min-h-[72vh] lg:items-center", i === active ? "lg:opacity-100" : "lg:opacity-35")}
              >
                <div className="w-full">
                  <div className="frame mb-5 aspect-[752/496] lg:hidden">
                    <Image src={panel.src} alt={panel.alt} fill sizes="100vw" className="object-cover" />
                  </div>
                  <p className="kicker">
                    Panel {String(i + 1).padStart(2, "0")}
                    {panel.who ? <span className="text-muted"> · {panel.who}</span> : null}
                  </p>
                  {panel.line ? (
                    <blockquote className="italic-serif mt-4 text-2xl leading-snug text-paper md:text-3xl">“{panel.line}”</blockquote>
                  ) : (
                    <p className="mt-4 text-lg text-muted">{panel.alt}.</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-20">
          <Film base="/media/film/crate" title="Once Upon a Crate" meta="Motion comic · 0:44" />
        </div>
      </div>
    </section>
  )
}
