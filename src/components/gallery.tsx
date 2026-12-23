"use client"

import { asset } from "@/lib/asset"
import { cn } from "@/lib/cn"
import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"

export type GalleryItem = { src: string; /** Small version for the grid. */ thumb?: string; alt: string; caption?: string; width?: number; height?: number }

/** Thumbnails that open a native modal <dialog> lightbox with arrow-key paging. */
export function Gallery({
  items,
  className,
  itemClassName,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  aspect = "aspect-video",
  label = "Gallery",
}: {
  items: GalleryItem[]
  className?: string
  itemClassName?: string
  sizes?: string
  aspect?: string
  label?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const open = (i: number) => {
    setIndex(i)
    dialog.current?.showModal()
  }
  const step = useCallback((d: number) => setIndex((i) => (i + d + items.length) % items.length), [items.length])

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1)
      if (e.key === "ArrowLeft") step(-1)
    }
    el.addEventListener("keydown", onKey)
    return () => el.removeEventListener("keydown", onKey)
  }, [step])

  const item = items[index]
  return (
    <>
      <ul className={className} aria-label={label}>
        {items.map((it, i) => (
          <li key={it.src} className={itemClassName}>
            <button type="button" data-cursor="View" onClick={() => open(i)} className={cn("frame group block w-full cursor-zoom-in", aspect)} aria-label={`Open: ${it.alt}`}>
              <Image src={it.thumb ?? it.src} alt={it.alt} fill sizes={sizes} className="object-cover transition duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]" />
            </button>
            {it.caption ? <p className="mt-2 text-sm text-muted">{it.caption}</p> : null}
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className="modal" aria-label={`${label}: image ${index + 1} of ${items.length}`} data-lenis-prevent {...({ closedby: "any" } as object)}>
        {item ? (
          <figure className="relative flex max-h-[94dvh] flex-col">
            <div className="relative min-h-0 flex-1">
              {/* eslint-disable-next-line @next/next/no-img-element -- natural size inside the modal */}
              <img src={asset(item.src)} alt={item.alt} className="mx-auto max-h-[82dvh] w-auto object-contain" />
            </div>
            <figcaption className="flex items-center justify-between gap-4 border-t border-[var(--line)] px-4 py-3 text-sm text-muted">
              <span>{item.caption ?? item.alt}</span>
              <span className="mono shrink-0 text-xs">
                {index + 1} / {items.length}
              </span>
            </figcaption>
            {items.length > 1 ? (
              <>
                <button type="button" className="absolute top-1/2 left-3 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-2xl hover:bg-gold hover:text-[var(--bg-sunk)]" onClick={() => step(-1)} aria-label="Previous image">
                  ‹
                </button>
                <button type="button" className="absolute top-1/2 right-3 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-2xl hover:bg-gold hover:text-[var(--bg-sunk)]" onClick={() => step(1)} aria-label="Next image">
                  ›
                </button>
              </>
            ) : null}
            <form method="dialog" className="absolute top-3 right-3">
              <button className="grid size-11 place-items-center rounded-full bg-black/55 text-xl hover:bg-gold hover:text-[var(--bg-sunk)]" aria-label="Close" autoFocus>
                ✕
              </button>
            </form>
          </figure>
        ) : null}
      </dialog>
    </>
  )
}
