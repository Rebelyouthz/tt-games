"use client"

import { jumps } from "@/data/pages"
import { playClick } from "@/lib/audio"
import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
const all = jumps.map((j, i) => ({ ...j, i, hay: plain(`${j.title} ${j.group} ${j.note}`) }))

/** Type two letters, press Enter, be there. Opens with Ctrl/Cmd + K, "/" or the button in the header. */
export function JumpBox({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const [query, setQuery] = useState("")
  const [at, setAt] = useState(0)
  const list = useRef<HTMLDivElement>(null)

  const hits = useMemo(() => {
    const words = plain(query).split(/\s+/).filter(Boolean)
    if (!words.length) return all.slice(0, 13)
    return all.filter((j) => words.every((w) => j.hay.includes(w))).sort((a, b) => Number(plain(b.title).startsWith(words[0])) - Number(plain(a.title).startsWith(words[0])))
  }, [query])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")
      if (!((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing))) return
      e.preventDefault()
      const el = dialog.current
      if (el?.open) el.close()
      else if (!document.querySelector("dialog[open]")) el?.showModal()
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [dialog])

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" })
  }, [at, hits])

  return (
    <dialog
      ref={dialog}
      className="jump"
      aria-label="Jump to a page"
      data-lenis-prevent
      onClose={() => {
        setQuery("")
        setAt(0)
      }}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <div className="jump-field">
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="jump-list"
          aria-activedescendant={hits[at] ? `jump-${hits[at].i}` : undefined}
          aria-label="Where to?"
          placeholder="Where to?"
          autoFocus
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setAt(0)
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setAt((k) => Math.min(hits.length - 1, k + 1))
            else if (e.key === "ArrowUp") setAt((k) => Math.max(0, k - 1))
            else if (e.key === "Enter") list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.click()
            else return
            e.preventDefault()
          }}
        />
        <button type="button" className="kicker" onClick={() => dialog.current?.close()}>
          Close
        </button>
      </div>
      <div ref={list} id="jump-list" role="listbox" aria-label="Places" className="jump-list">
        {hits.map((j, k) => (
          <Link
            key={j.i}
            id={`jump-${j.i}`}
            role="option"
            aria-selected={k === at}
            tabIndex={-1}
            href={j.href}
            style={{ ["--i" as string]: Math.min(k, 12) }}
            onPointerMove={() => k !== at && setAt(k)}
            onClick={(e) => {
              playClick()
              if (!e.defaultPrevented) dialog.current?.close()
            }}
          >
            <span className="jump-title">{j.title}</span>
            <span className="jump-note">{j.note}</span>
            <span className="jump-group">{j.group}</span>
          </Link>
        ))}
        {hits.length ? null : <p className="p-6 text-muted">Nothing here by that name. Try a game, “trailer” or “roadmap”.</p>}
      </div>
    </dialog>
  )
}
