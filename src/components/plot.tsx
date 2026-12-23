"use client"

import "./plot.css"
import { HiddenGem } from "@/components/gem"
import type { Depth } from "@/data/depth"
import { asset } from "@/lib/asset"
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"

/** The story as one long scroll: the picture stays put and changes with a blade as you read on. */
export function Plot({ id, lead, beats, gem, children }: { id: string; lead: string; beats: Depth["beats"]; gem?: boolean; children?: ReactNode }) {
  const list = useRef<HTMLOListElement>(null)
  const [now, setNow] = useState(0)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = list.current
    if (!el) return
    const items = [...el.children]
    const read = new IntersectionObserver(
      (seen) => {
        for (const e of seen) if (e.isIntersecting) setNow(items.indexOf(e.target))
      },
      { rootMargin: "-55% 0px -40% 0px" },
    )
    for (const item of items) read.observe(item)
    const close = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), close.disconnect()), { rootMargin: "900px 0px" })
    close.observe(el)
    return () => {
      read.disconnect()
      close.disconnect()
    }
  }, [])
  return (
    <section id="story-part" className="plot border-t border-[var(--line)]" aria-labelledby="story">
      <div className="plot-stage" aria-hidden>
        <div className="plot-pictures">
          {beats.map((b, i) => (
            <div key={b.art} className="plot-picture" data-on={i <= now || undefined} data-now={i === now || undefined} style={{ zIndex: i }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- its own srcset, no optimiser on static hosting */}
              {near || i === 0 ? <img src={asset(`${b.art}.webp`)} srcSet={`${asset(`${b.art}-s.webp`)} 800w, ${asset(`${b.art}.webp`)} 1600w`} sizes="(min-width: 64rem) 58vw, 100vw" alt="" loading="lazy" decoding="async" /> : null}
            </div>
          ))}
        </div>
        <ol className="plot-steps">
          {beats.map((b, i) => (
            <li key={b.title} data-on={i <= now || undefined} />
          ))}
        </ol>
      </div>
      <div className="plot-text">
        <h2 id="story" className="title-sm">
          {lead}
        </h2>
        {gem ? <HiddenGem game={id} className="mt-6 ml-24" /> : null}
        <ol ref={list}>
          {beats.map((b, i) => (
            <li key={b.title} className="beat" data-now={i === now || undefined}>
              <p className="beat-mark">{b.mark}</p>
              <h3>{b.title}</h3>
              <p>{b.text}</p>
              {b.say ? (
                <div className="beat-say">
                  {b.say.map((s, j) => (
                    <p key={s.line} style={{ "--j": j } as CSSProperties}>
                      <span>{s.who}</span>
                      <q>{s.line}</q>
                    </p>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ol>
        {children}
      </div>
    </section>
  )
}
