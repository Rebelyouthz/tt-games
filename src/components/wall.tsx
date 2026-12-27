"use client"

import { SignIn } from "@/components/sign-in"
import { TuffieArt } from "@/components/tuffie"
import { games } from "@/data/games"
import { ago } from "@/lib/dates"
import { stageOf, useFan } from "@/lib/fan"
import { connected, useStudio } from "@/lib/studio"
import { answerNote, mine, PAGE, pin, putBack, readWall, report, takeDown, type Note } from "@/lib/wall"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

const LIMIT = 280
const LOCAL = "tt-wall-v1"
const KEEP = 12
const title = (id: string) => games.find((g) => g.id === id)?.title
const accent = (id: string) => games.find((g) => g.id === id)?.accent ?? "var(--gold)"
/** The same note always hangs at the same angle. */
const tilt = (id: string) => (([...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 997) * 5 - 2.5).toFixed(2)

/**
 * The wall. Everybody reads it; a signed-in Tuffie can pin a note. While the studio server is
 * not open, notes stay in the browser that wrote them, and the page says so.
 */
export function Wall() {
  const fan = useFan()
  const { email, owner } = useStudio()
  const [game, setGame] = useState("")
  const [notes, setNotes] = useState<Note[] | null>(null)
  const [own, setOwn] = useState<Set<string>>(new Set())
  const [more, setMore] = useState(false)
  const [text, setText] = useState("")
  const [about, setAbout] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [fresh, setFresh] = useState("")
  const box = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    let dead = false
    const read = async () => {
      if (!connected) {
        try {
          return JSON.parse(localStorage.getItem(LOCAL) ?? "[]") as Note[]
        } catch {
          return []
        }
      }
      return readWall(game)
    }
    read()
      .then((list) => {
        if (dead) return
        setNotes(list)
        setMore(connected && list.length === PAGE)
        if (!connected) setOwn(new Set(list.map((n) => n.id)))
        setError("")
      })
      .catch(() => {
        if (dead) return
        setNotes([])
        setError("The wall could not be reached. Try again in a moment.")
      })
    return () => {
      dead = true
    }
  }, [game, email])
  useEffect(() => {
    if (connected && email) void mine().then(setOwn)
  }, [email])

  const keep = (list: Note[]) => {
    setNotes(list)
    if (connected) return
    try {
      localStorage.setItem(LOCAL, JSON.stringify(list))
    } catch {}
  }
  const shown = (notes ?? []).filter((n) => !game || n.game === game)
  const stage = stageOf(fan).stage.id
  const canWrite = fan.account && stage !== "egg" && (!connected || email)

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    const body = text.trim()
    if (!fan.account || body.length < 2) return
    setBusy(true)
    const draft = { name: fan.account.tuffie, body, game: about, stage, color: fan.account.color, wear: fan.wear }
    const made = connected ? await pin(draft).catch(() => "The wall could not be reached. Try again in a moment.") : { ...draft, id: crypto.randomUUID(), up: true, created_at: new Date().toISOString() }
    setBusy(false)
    if (typeof made === "string") return setError(made)
    setError("")
    setText("")
    setFresh(made.id)
    setOwn((s) => new Set(s).add(made.id))
    if (game && game !== made.game) setGame("")
    keep([made, ...(notes ?? [])].slice(0, connected ? undefined : KEEP))
  }
  const remove = async (id: string) => {
    if (connected && !(await takeDown(id).catch(() => false))) return setError("It would not come down. Try again.")
    keep((notes ?? []).filter((n) => n.id !== id))
  }

  return (
    <div className="wall">
      <div className="wall-write">
        {canWrite && fan.account ? (
          <form onSubmit={send} className="note note-new" style={{ ["--accent" as string]: accent(about) }}>
            <TuffieArt stage={stage} color={fan.account.color} wear={fan.wear} className="note-face" />
            <label className="grid flex-1 gap-2">
              <span className="text-sm text-muted">{fan.account.tuffie} writes</span>
              <textarea
                ref={box}
                className="note-input"
                value={text}
                maxLength={LIMIT}
                required
                minLength={2}
                rows={3}
                placeholder="Say something to the studio, or to each other"
                onChange={(e) => setText(e.target.value)}
              />
            </label>
            <div className="note-foot">
              <label className="flex items-center gap-2 text-sm text-muted">
                About
                <select className="field min-h-10 w-auto py-1" value={about} onChange={(e) => setAbout(e.target.value)}>
                  <option value="">everything</option>
                  {games.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
                </select>
              </label>
              <span className="text-sm text-dim" aria-live="off">
                {LIMIT - text.length}
              </span>
              <button className="btn btn-solid" disabled={busy || text.trim().length < 2}>
                Pin it
              </button>
            </div>
          </form>
        ) : (
          <div className="note note-new">
            <TuffieArt stage={fan.account ? stage : "egg"} color={fan.account?.color} className="note-face" />
            {fan.account ? (
              <SignIn lead={`Sign in and ${fan.account.tuffie} can pin a note.`} />
            ) : (
              <div className="grid justify-items-start gap-4">
                <p className="text-muted">Only Tuffies can reach the wall. Hatch one and it holds the pen for you.</p>
                <Link href="/tuffie" className="btn btn-solid">
                  Hatch a Tuffie
                </Link>
              </div>
            )}
          </div>
        )}
        {error ? (
          <p role="alert" className="text-sm text-[var(--stop)]">
            {error}
          </p>
        ) : null}
        <p className="text-sm text-muted">
          The studio answers on the wall. For something private,{" "}
          <Link href="/inbox#write" className="underline underline-offset-4">
            write a letter
          </Link>
          .
        </p>
        {!connected ? <p className="text-sm text-dim">The shared wall opens together with sign-in. Until then your notes hang here in your own browser, and only you can see them.</p> : null}
      </div>

      <div className="wall-notes">
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Show notes about">
          {[{ id: "", title: "All" }, ...games].map((g) => (
            <button key={g.id} type="button" className="chip cursor-pointer" aria-pressed={game === g.id} onClick={() => setGame(g.id)}>
              {g.title}
            </button>
          ))}
        </div>
        {notes === null ? (
          <p className="text-muted" role="status">
            Lighting the lantern.
          </p>
        ) : shown.length ? (
          <ul className="wall-grid">
            {shown.map((n) => (
              <li key={n.id} className="note" data-fresh={n.id === fresh || undefined} data-hidden={!n.up || undefined} style={{ ["--accent" as string]: accent(n.game), rotate: `${tilt(n.id)}deg` }}>
                <TuffieArt stage={n.stage} color={n.color} wear={n.wear} className="note-face" />
                <div className="min-w-0 flex-1">
                  <p className="display text-lg">{n.name}</p>
                  <p className="note-body">{n.body}</p>
                </div>
                {n.answer ? (
                  <p className="note-answer">
                    <span>TT Games</span> {n.answer}
                  </p>
                ) : null}
                {owner ? (
                  <form
                    className="flex basis-full gap-3"
                    onSubmit={async (e) => {
                      e.preventDefault()
                      const answer = String(new FormData(e.currentTarget).get("answer") ?? "").trim()
                      if (await answerNote(n.id, answer).catch(() => false)) setNotes((l) => (l ?? []).map((x) => (x.id === n.id ? { ...x, answer } : x)))
                      else setError("The answer did not stick. Try again.")
                    }}
                  >
                    <input name="answer" className="note-input" maxLength={500} defaultValue={n.answer} placeholder="Answer as TT Games" aria-label={`Answer ${n.name}`} />
                    <button className="note-act">Answer</button>
                  </form>
                ) : null}
                <div className="note-foot text-sm text-dim">
                  <span>
                    {title(n.game) ? <span style={{ color: accent(n.game) }}>{title(n.game)} · </span> : null}
                    <time dateTime={n.created_at}>{ago(n.created_at)}</time>
                    {n.up ? "" : " · hidden after reports"}
                  </span>
                  {own.has(n.id) || owner ? (
                    <span className="flex gap-3">
                      {!n.up ? (
                        <button type="button" className="note-act" onClick={async () => (await putBack(n.id)) && setNotes((l) => (l ?? []).map((x) => (x.id === n.id ? { ...x, up: true } : x)))}>
                          Put back
                        </button>
                      ) : null}
                      <button type="button" className="note-act" onClick={() => remove(n.id)}>
                        Take down
                      </button>
                    </span>
                  ) : email ? (
                    <button
                      type="button"
                      className="note-act"
                      onClick={async (e) => {
                        const el = e.currentTarget
                        if (await report(n.id).catch(() => false)) {
                          el.textContent = "Reported"
                          el.disabled = true
                        }
                      }}
                    >
                      Report
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="wall-bare">{game ? `Nobody has said a word about ${title(game)} yet.` : "Bare stone. The first note is the one people remember."}</p>
        )}
        {more ? (
          <button
            type="button"
            className="btn mt-10"
            onClick={async () => {
              const next = await readWall(game, notes?.at(-1)?.created_at).catch(() => [])
              setNotes([...(notes ?? []), ...next])
              setMore(next.length === PAGE)
            }}
          >
            Older notes
          </button>
        ) : null}
      </div>
    </div>
  )
}
