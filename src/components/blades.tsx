"use client"

import { LoopVideo } from "@/components/media"
import { asset } from "@/lib/asset"
import { playClick } from "@/lib/audio"
import Link from "next/link"
import { useRef, useState } from "react"

export type Blade = { id: string; href: string; title: string; note: string; accent: string; mark: string; loop?: string }

/**
 * A menu cut into slanted slices. The one under the pointer opens. On a touchscreen you can
 * press anywhere, slide across the slices and let go on the one you want. They stay ordinary links.
 */
export function Blades({ items, label, current, onPick }: { items: Blade[]; label: string; current?: (href: string) => boolean; onPick?: (e: React.MouseEvent) => void }) {
  const [hot, setHot] = useState(-1)
  const press = useRef<{ x: number; y: number; from: number } | null>(null)
  const skip = useRef(false)

  const under = (e: React.PointerEvent) => {
    const li = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-blade]")
    return li && e.currentTarget.contains(li) ? Number(li.dataset.blade) : -1
  }

  return (
    <ul
      className="blades"
      aria-label={label}
      data-any={hot >= 0 || undefined}
      onPointerDown={(e) => {
        skip.current = false
        if (e.pointerType === "mouse") return
        const k = under(e)
        press.current = { x: e.clientX, y: e.clientY, from: k }
        setHot(k)
      }}
      onPointerMove={(e) => {
        const k = under(e)
        if (k !== hot) {
          setHot(k)
          if (press.current && k >= 0) navigator.vibrate?.(8)
        }
      }}
      onPointerUp={(e) => {
        const p = press.current
        press.current = null
        if (!p || Math.hypot(e.clientX - p.x, e.clientY - p.y) < 10) return
        // The finger slid: go to the slice it was let go on, not the one it started on.
        const k = under(e)
        const link = k >= 0 ? e.currentTarget.querySelectorAll("a")[k] : null
        link?.click()
        skip.current = true
      }}
      onPointerCancel={() => {
        press.current = null
        setHot(-1)
      }}
      onPointerLeave={() => !press.current && setHot(-1)}
      onClickCapture={(e) => {
        if (!skip.current || !e.nativeEvent.isTrusted) return
        skip.current = false
        e.preventDefault()
        e.stopPropagation()
      }}
    >
      {items.map((b, k) => (
        <li key={b.id} data-blade={k} data-hot={hot === k || undefined} style={{ ["--accent" as string]: b.accent, ["--i" as string]: k }}>
          <Link
            href={b.href}
            draggable={false}
            aria-current={current?.(b.href) ? "page" : undefined}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHot(k)}
            onClick={(e) => {
              playClick()
              onPick?.(e)
            }}
          >
            {b.loop ? (
              hot === k ? (
                <LoopVideo base={b.loop} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={asset(`${b.loop}.webp`)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
              )
            ) : null}
            <span className="blade-shade" />
            <span className="blade-mark" aria-hidden>
              {b.mark}
            </span>
            <span className="blade-text">
              <span className="blade-title">{b.title}</span>
              <span className="blade-note">{b.note}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
