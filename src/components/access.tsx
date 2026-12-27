"use client"

import { TuffieArt } from "@/components/tuffie"
import { getApp } from "@/data/apps"
import { getEntry } from "@/data/catalog"
import { SignIn } from "@/components/sign-in"
import { ask, buildUrl, closeDoor, openDoor, useAccess, type Channel } from "@/lib/access"
import { connected, useStudio } from "@/lib/studio"
import { asset } from "@/lib/asset"
import { cn } from "@/lib/cn"
import { useFan } from "@/lib/fan"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

/** Games and apps go through the same door. */
export const titleOf = (id: string) => getEntry(id)?.title ?? getApp(id)?.title ?? id

const channels: { id: Channel; name: string; line: string }[] = [
  { id: "alpha", name: "Alpha", line: "Early and rough. New things first, and they break." },
  { id: "beta", name: "Beta", line: "Closer to done. Fewer surprises, more to finish." },
  { id: "demo", name: "Demo", line: "A short piece that holds together. Open to every account." },
]

function Lock({ open = false }: { open?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0 fill-none stroke-current" strokeWidth="1.8" aria-hidden>
      <path d="M5 11h14v9H5z" fill="currentColor" stroke="none" />
      <path d={open ? "M8 11V7.5a4 4 0 0 1 7.6-1.8" : "M8 11V7.5a4 4 0 0 1 8 0V11"} />
    </svg>
  )
}

/** Every "play" on the site: a locked door that opens the request dialog. */
export function PlayGate({ id, className = "btn btn-solid", short = false }: { id: string; className?: string; short?: boolean }) {
  const { requests } = useAccess()
  const fan = useFan()
  const mine = requests.find((r) => r.game === id)
  const app = Boolean(getApp(id))
  const granted = mine?.status === "granted"
  const up = getApp(id)?.open
  if (up && fan.account)
    return (
      <a href={asset(up)} target="_blank" rel="noreferrer" className={className} data-cursor="Open">
        <Lock open /> Open the app
      </a>
    )
  return (
    <button type="button" className={className} onClick={() => openDoor(id)} aria-haspopup="dialog" data-cursor={granted ? "Play" : "Locked"}>
      <Lock open={granted} />
      {app ? (mine ? "On your list" : up ? "Open the app" : "Get the app") : granted ? "Play" : mine ? (short ? "Asked" : "Access requested") : short ? "Get access" : "Request alpha access"}
    </button>
  )
}

/** One dialog for the whole site, mounted in the shell. */
export function AccessDialog() {
  const { open } = useAccess()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) ref.current?.showModal()
    else ref.current?.close()
  }, [open])
  return (
    <dialog ref={ref} className="door" aria-labelledby="door-title" onClose={closeDoor} onClick={(e) => e.target === ref.current && closeDoor()} data-lenis-prevent>
      {open ? <Door key={open} id={open} /> : null}
    </dialog>
  )
}

function Door({ id }: { id: string }) {
  const fan = useFan()
  const access = useAccess()
  const { email } = useStudio()
  const [channel, setChannel] = useState<Channel>("alpha")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const title = titleOf(id)
  const app = Boolean(getApp(id))
  const mine = access.requests.find((r) => r.game === id)

  const run = async (work: () => Promise<string | null>) => {
    setBusy(true)
    setError("")
    const problem = await work().catch(() => "The studio could not be reached. Try again in a moment.")
    setBusy(false)
    if (problem) setError(problem)
    return !problem
  }

  const take = (from: Channel) =>
    run(async () => {
      const url = await buildUrl(id, from)
      if (!url) return `${title} is not up for download yet. The next letter in your inbox says when.`
      location.assign(url)
      return null
    })

  return (
    <div className="grid gap-6 p-6 sm:p-9">
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="kicker flex items-center gap-2 text-gold">
            <Lock open={mine?.status === "granted"} /> {app ? "The studio's apps" : "Test builds"}
          </p>
          <h2 id="door-title" className="title-md mt-3">
            {title}
          </h2>
        </div>
        <button type="button" className="btn min-h-10 px-3 py-2" onClick={closeDoor} aria-label="Close">
          ✕
        </button>
      </div>

      {!fan.account ? (
        <div className="grid items-center gap-6 sm:grid-cols-[8rem_1fr]">
          <TuffieArt stage="egg" className="mx-auto w-28" />
          <div>
            <p className="text-muted">{app ? "The apps come with an account." : "Test builds are for accounts."} Your account is a Tuffie: name one, it hatches, and {app ? "they are yours to take" : "you can play the demos and ask for the rest"}.</p>
            <Link href="/tuffie" className="btn btn-solid mt-5" onClick={closeDoor}>
              Create your account <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
        </div>
      ) : connected && !email ? (
        <SignIn lead={app ? `Sign in and ${title} is yours.` : `Sign in so the studio can let ${fan.account.tuffie} in.`} />
      ) : app && connected ? (
        <div>
          <p className="text-muted">
            {getApp(id)!.line} It runs on: {getApp(id)!.runs.toLowerCase()}.
          </p>
          <button type="button" className="btn btn-solid mt-5" disabled={busy} onClick={() => take("app")}>
            <Lock open /> Take {title}
          </button>
        </div>
      ) : app && !mine ? (
        <div>
          <p className="text-muted">The downloads open together with studio sign-in. Put {title} on your list now and it waits for you there.</p>
          <button type="button" className="btn btn-solid mt-5" disabled={busy} onClick={() => run(() => ask(id, "app", fan.account!.tuffie, ""))}>
            Put it on my list
          </button>
        </div>
      ) : mine?.status === "granted" ? (
        <div>
          <p className="text-muted">You are in. This is the {mine.channel} build, so it can break.</p>
          <button
            type="button"
            className="btn btn-solid mt-5"
            disabled={busy}
            onClick={() => take(mine.channel)}
          >
            <Lock open /> Play {title}
          </button>
        </div>
      ) : mine ? (
        <div role="status">
          <p className="text-lg">
            {app ? `${title} is on ${fan.account.tuffie}'s list.` : `${fan.account.tuffie} asked for the ${mine.channel}.`}
          </p>
          <p className="mt-2 text-muted">
            {mine.status === "saved"
              ? `Studio sign-in is not open yet, so your ${app ? "list" : "request"} is kept in this browser and has not been sent.`
              : mine.status === "declined"
                ? "This round is full. Your request stays on the list."
                : "It is with the studio. When you are let in, this door opens."}
          </p>
        </div>
      ) : (
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault()
            const note = String(new FormData(e.currentTarget).get("note") ?? "")
            // A demo is open to every account, so there is nobody to ask.
            void (channel === "demo" && connected ? take("demo") : run(() => ask(id, channel, fan.account!.tuffie, note)))
          }}
        >
          <fieldset className="grid gap-3 sm:grid-cols-3">
            <legend className="kicker mb-3">Which build</legend>
            {channels.map((c) => (
              <label key={c.id} className={cn("cursor-pointer border p-4 transition-colors has-[:focus-visible]:outline-2", channel === c.id ? "border-[var(--gold)] bg-[oklch(0.8_0.12_80/0.08)]" : "border-[var(--line)] hover:border-[var(--line-strong)]")}>
                <input type="radio" name="channel" value={c.id} checked={channel === c.id} onChange={() => setChannel(c.id)} className="sr-only" />
                <span className="display block text-xl">{c.name}</span>
                <span className="mt-1 block text-sm text-muted">{c.line}</span>
              </label>
            ))}
          </fieldset>
          {connected && channel !== "demo" ? (
            <label className="grid gap-2">
              <span className="kicker">Anything the studio should know</span>
              <textarea className="field min-h-24" name="note" maxLength={500} placeholder="Optional" />
            </label>
          ) : connected ? null : (
            <p className="text-sm text-dim">Studio sign-in is not open yet. Your request is kept in this browser until it is.</p>
          )}
          <button className="btn btn-solid justify-self-start" disabled={busy}>
            {channel === "demo" && connected ? "Play the demo" : "Ask for access"}
          </button>
        </form>
      )}
      {error ? (
        <p role="alert" className="text-sm text-[var(--blood)]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
