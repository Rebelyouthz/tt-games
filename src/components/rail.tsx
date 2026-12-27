"use client"

import { cn } from "@/lib/cn"
import { useEffect, useRef, useState } from "react"

/** Slanted tabs that stay under the header and follow the section being read. */
export function Rail({ items, label, accent = "var(--gold)", numbered = false }: { items: { anchor: string; label: string }[]; label: string; accent?: string; numbered?: boolean }) {
  const [active, setActive] = useState("")
  const list = useRef<HTMLOListElement>(null)
  const key = items.map((x) => x.anchor).join()
  useEffect(() => {
    const io = new IntersectionObserver(
      (seen) => {
        for (const e of seen) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: "-40% 0px -55% 0px" },
    )
    for (const id of key.split(",")) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [key])
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>(`[data-anchor="${active}"]`)
    if (el && list.current) list.current.scrollTo({ left: el.offsetLeft - 40, behavior: "smooth" })
  }, [active])
  return (
    <nav aria-label={label} className="rail" style={{ ["--accent" as string]: accent }}>
      <ol ref={list} className="wrap">
        {items.map((item, i) => (
          <li key={item.anchor} data-anchor={item.anchor}>
            <a href={`#${item.anchor}`} aria-current={active === item.anchor ? "location" : undefined} className={cn(active === item.anchor && "is-on")}>
              <span>
                {numbered ? <small>{String(i + 1).padStart(2, "0")}</small> : null}
                {item.label}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
