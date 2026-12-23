"use client"

import { MailDesk } from "@/components/mail"
import { TuffieArt } from "@/components/tuffie"
import { letters } from "@/data/letters"
import { cn } from "@/lib/cn"
import { prettyDate } from "@/lib/dates"
import { readLetter, useFan } from "@/lib/fan"
import { unreadMail, useMail } from "@/lib/mail"
import Link from "next/link"
import { useEffect, useState } from "react"

type Side = "from" | "to"

/** The post: letters from the studio, and the line back to it. `/inbox?about=hnt#write` opens the pen. */
export function Inbox() {
  const fan = useFan()
  const post = useMail()
  const [side, setSide] = useState<Side>("from")
  const [about, setAbout] = useState("idea")
  useEffect(() => {
    const look = () => {
      if (location.hash !== "#write") return
      setAbout(new URLSearchParams(location.search).get("about") ?? "idea")
      setSide("to")
    }
    look()
    window.addEventListener("hashchange", look)
    return () => window.removeEventListener("hashchange", look)
  }, [])
  if (!fan.account) {
    return (
      <div className="grid items-center gap-10 border border-[var(--line)] p-8 md:grid-cols-[10rem_1fr] md:p-12">
        <TuffieArt stage="egg" className="mx-auto w-32 md:w-full" />
        <div>
          <h2 className="title-sm">The post is for Tuffie owners</h2>
          <p className="mt-3 max-w-xl text-muted">Hatch a Tuffie and the studio letters land here: what shipped, what is next, and the odd thing that went wrong. You can write back, too.</p>
          <Link href="/tuffie" className="btn btn-solid mt-6">
            Hatch your Tuffie <span className="arrow" aria-hidden>→</span>
          </Link>
          <ul className="mt-10 grid gap-2 text-sm text-dim" aria-label="Recent letters">
            {letters.slice(0, 3).map((l) => (
              <li key={l.id}>
                {prettyDate(l.date)} · {l.title}
              </li>
            ))}
          </ul>
        </div>
      </div>
    )
  }
  const unread = letters.filter((l) => !fan.letters.includes(l.id)).length
  const replies = unreadMail(post)
  const tabs: [Side, string, number][] = [
    ["from", "From the studio", unread],
    ["to", "To the studio", replies],
  ]
  return (
    <>
      <div className="post-tabs" role="tablist" aria-label="Post">
        {tabs.map(([id, name, count]) => (
          <button key={id} type="button" role="tab" id={`post-${id}`} aria-controls="post" aria-selected={side === id} tabIndex={side === id ? 0 : -1} onClick={() => setSide(id)} onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
              const to = side === "from" ? "to" : "from"
              setSide(to)
              document.getElementById(`post-${to}`)?.focus()
            }}
          >
            <span>
              {name}
              {count ? <b aria-label={`${count} unread`}>{count}</b> : null}
            </span>
          </button>
        ))}
      </div>
      <div id="post" role="tabpanel" aria-labelledby={`post-${side}`}>
        {side === "from" ? <Letters read={fan.letters} /> : <MailDesk key={about} about={about} />}
      </div>
    </>
  )
}

/** Reading one is remembered and warms the Tuffie. */
function Letters({ read: opened }: { read: string[] }) {
  return (
    <ol className="border-t border-[var(--line)]">
      {letters.map((l) => {
        const read = opened.includes(l.id)
        return (
          <li key={l.id} className="border-b border-[var(--line)]">
            <details
              className="letter group"
              onToggle={(e) => {
                if ((e.currentTarget as HTMLDetailsElement).open) readLetter(l.id, l.title)
              }}
            >
              <summary className="grid cursor-pointer list-none grid-cols-[1.25rem_1fr] gap-x-4 gap-y-1 py-6 md:grid-cols-[1.25rem_9rem_1fr_auto] md:items-baseline">
                <span aria-hidden className={cn("mt-2 size-2 rotate-45 md:mt-0", read ? "border border-[var(--line-strong)]" : "bg-[var(--blood)] shadow-[0_0_10px_oklch(0.52_0.18_27/.8)]")} />
                <span className="kicker col-start-2 md:col-start-auto">{prettyDate(l.date)}</span>
                <span className="col-start-2 md:col-start-auto">
                  <span className={cn("display block text-2xl", read ? "text-paper/80" : "text-paper")}>
                    {l.title}
                    {read ? null : <span className="sr-only"> (unread)</span>}
                  </span>
                  <span className="mt-1 block text-muted">{l.teaser}</span>
                </span>
                <span aria-hidden className="kicker col-start-2 transition-transform group-open:rotate-45 md:col-start-auto">
                  +
                </span>
              </summary>
              <div className="prose-measure grid gap-4 pb-8 pl-9 text-lg leading-relaxed md:pl-[calc(1.25rem+9rem+2rem)]">
                {l.body.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
                {l.link ? (
                  <p>
                    <Link href={l.link.href} className="btn mt-2">
                      {l.link.label} <span className="arrow" aria-hidden>→</span>
                    </Link>
                  </p>
                ) : null}
                <p className="text-sm text-dim">— TimmieTooth Games</p>
              </div>
            </details>
          </li>
        )
      })}
    </ol>
  )
}
