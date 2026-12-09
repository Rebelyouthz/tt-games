"use client"

import { cn } from "@/components/ui"
import { useEffect, useRef, useState } from "react"

/** Sticky chapter rail: highlights the era in the middle of the viewport. */
export function EraNav({ items }: { items: { anchor: string; label: string; span: string }[] }) {
  const [active, setActive] = useState(items[0]?.anchor)
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: "-40% 0px -55% 0px" },
    )
    items.forEach((i) => {
      const el = document.getElementById(i.anchor)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [items])
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>(`[data-anchor="${active}"]`)
    if (el && list.current) list.current.scrollTo({ left: el.offsetLeft - 24, behavior: "smooth" })
  }, [active])
  return (
    <nav aria-label="Waterdrop builds" className="sticky top-[var(--header-h)] z-30 border-y border-[var(--line)] bg-[oklch(0.12_0.006_60/.86)] backdrop-blur-md">
      <ol ref={list} className="wrap flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
        {items.map((item, i) => (
          <li key={item.anchor} data-anchor={item.anchor} className="shrink-0">
            <a
              href={`#${item.anchor}`}
              aria-current={active === item.anchor ? "location" : undefined}
              className={cn(
                "flex items-baseline gap-2 px-3 py-2 text-sm whitespace-nowrap transition-colors",
                active === item.anchor ? "bg-[var(--water)] text-[var(--bg-sunk)]" : "text-muted hover:text-paper",
              )}
            >
              <span className="mono text-[0.68rem] opacity-70">{String(i + 1).padStart(2, "0")}</span>
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
