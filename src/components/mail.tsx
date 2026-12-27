"use client"

import "./mail.css"
import { SignIn } from "@/components/sign-in"
import { TuffieArt } from "@/components/tuffie"
import { apps } from "@/data/apps"
import { games } from "@/data/games"
import { ago } from "@/lib/dates"
import { stageOf, useFan } from "@/lib/fan"
import { seenMail, sendWaiting, takeBack, useMail, write, type Mail } from "@/lib/mail"
import { connected, useStudio } from "@/lib/studio"
import { useEffect, useRef, useState } from "react"

const LIMIT = 2000
const kinds = [
  ["idea", "I have an idea"],
  ["bug", "Something broke"],
  ["work", "Work with the studio"],
  ["hello", "Just saying hello"],
]
export const aboutName = (id: string) => games.find((g) => g.id === id)?.title ?? apps.find((a) => a.slug === id)?.title ?? kinds.find(([k]) => k === id)?.[1] ?? ""

/** The line to the studio: what you wrote, what came back, and the pen. */
export function MailDesk({ about: first }: { about: string }) {
  const fan = useFan()
  const { email } = useStudio()
  const { mail, waiting, ready } = useMail()
  const [text, setText] = useState("")
  const [about, setAbout] = useState(first)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(0)
  const end = useRef<HTMLLIElement>(null)
  useEffect(() => {
    if (mail.length) seenMail()
  }, [mail])
  useEffect(() => {
    if (sent) end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [sent])
  if (!fan.account) return null
  const stage = stageOf(fan).stage.id
  const run = async (work: () => Promise<string | null>) => {
    setBusy(true)
    const problem = await work().catch(() => "The studio could not be reached. Try again in a moment.")
    setBusy(false)
    setError(problem ?? "")
    return !problem
  }
  const mayWrite = !connected || email
  const all: (Mail & { kept?: boolean })[] = [...mail, ...waiting.map((m) => ({ ...m, kept: true }))]

  return (
    <div className="mail">
      <ol className="mail-list" aria-label="Your letters and the studio's replies">
        {!all.length ? (
          <li className="mail-none">{ready ? "Nothing here yet. Ideas, bugs, big questions: write it down and it goes straight to the studio." : "Looking in the box."}</li>
        ) : null}
        {all.map((m) => (
          <li key={m.id} className="mail-one" data-studio={m.from_studio || undefined} data-kept={m.kept || undefined}>
            <p className="mail-body">{m.body}</p>
            <p className="mail-foot">
              <span>
                {m.from_studio ? "TT Games" : m.tuffie}
                {aboutName(m.about) ? ` · ${aboutName(m.about)}` : ""} · <time dateTime={m.created_at}>{ago(m.created_at)}</time>
                {m.kept ? " · not sent yet" : ""}
              </span>
              {!m.from_studio ? (
                <button type="button" className="note-act" disabled={busy} onClick={() => run(() => takeBack(m.id))}>
                  Take back
                </button>
              ) : null}
            </p>
          </li>
        ))}
        <li ref={end} aria-hidden />
      </ol>

      <div className="mail-pen">
        {mayWrite ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              const body = text.trim()
              if (body.length < 2 || !(await run(() => write({ tuffie: fan.account!.tuffie, about, body })))) return
              setText("")
              setSent(sent + 1)
            }}
          >
            <div className="mail-from">
              <TuffieArt key={sent} stage={stage} color={fan.account.color} wear={fan.wear} className={sent ? "is-off" : ""} />
              <span>
                {fan.account.tuffie} carries it
                <span className="block text-sm text-muted">Only you and the studio can read it.</span>
              </span>
            </div>
            <label className="grid gap-2">
              <span className="text-sm text-muted">What it is about</span>
              <select className="field" value={about} onChange={(e) => setAbout(e.target.value)}>
                {kinds.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
                <optgroup label="Games">
                  {games.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Apps">
                  {apps.map((a) => (
                    <option key={a.slug} value={a.slug}>
                      {a.title}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            <label className="grid gap-2">
              <span className="text-sm text-muted">Your letter</span>
              <textarea className="field" rows={7} value={text} maxLength={LIMIT} minLength={2} required onChange={(e) => setText(e.target.value)} />
            </label>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-dim">{text.length > LIMIT - 200 ? LIMIT - text.length : ""}</span>
              <button className="btn btn-solid" disabled={busy || text.trim().length < 2}>
                {connected ? "Send it" : "Keep it to send"}
              </button>
            </div>
          </form>
        ) : (
          <SignIn lead={`Sign in and ${fan.account.tuffie} can carry a letter to the studio.`} />
        )}
        {error ? (
          <p role="alert" className="text-sm text-[var(--stop)]">
            {error}
          </p>
        ) : null}
        {!connected ? (
          <p className="text-sm text-dim">The post opens together with studio sign-in. Until then your letters wait here in this browser, and nobody has read them.</p>
        ) : waiting.length && email ? (
          <button type="button" className="btn" disabled={busy} onClick={() => run(sendWaiting)}>
            Send the {waiting.length === 1 ? "letter" : `${waiting.length} letters`} that waited
          </button>
        ) : null}
      </div>
    </div>
  )
}
