"use client"

import { titleOf } from "@/components/access"
import { SignIn } from "@/components/sign-in"
import { answer, asked, type Asked } from "@/lib/access"
import { aboutName } from "@/components/mail"
import { everyLetter, reply as answerLetter, type Mail } from "@/lib/mail"
import { ago } from "@/lib/dates"
import { connected, numbers, useStudio, type Numbers } from "@/lib/studio"
import Link from "next/link"
import { useEffect, useState } from "react"

/** The owner's page: who came, who joined, who is asking to be let in. The database checks who asks. */
export function Desk() {
  const { ready, email, owner } = useStudio()
  if (!connected) return <p className="max-w-[60ch] text-muted">This is where the studio will see how many people came by and how many joined. It starts counting when the studio server is connected.</p>
  if (!ready) return <p className="text-muted">One moment.</p>
  if (!email) return <SignIn lead="This page is for the studio. Sign in with the owner's account." />
  if (!owner) return <p className="text-muted">This page is for the studio.</p>
  return <Open />
}

function Open() {
  const [n, setN] = useState<Numbers | null>(null)
  const [rows, setRows] = useState<Asked[]>([])
  const [post, setPost] = useState<Mail[]>([])
  const [error, setError] = useState("")
  useEffect(() => {
    const read = () =>
      Promise.all([numbers(), asked(), everyLetter()])
        .then(([a, b, c]) => {
          setN(a)
          setRows(b)
          setPost(c)
          setError("")
        })
        .catch(() => setError("The numbers could not be read."))
    void read()
    const timer = window.setInterval(() => !document.hidden && read(), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  if (error)
    return (
      <p role="alert" className="text-[var(--stop)]">
        {error}
      </p>
    )
  if (!n) return <p className="text-muted">Counting.</p>
  const waiting = rows.filter((r) => r.status === "pending")
  const reply = async (id: string, status: "granted" | "declined") => {
    const problem = await answer(id, status)
    if (problem) setError(problem)
    else setRows((l) => l.map((r) => (r.id === id ? { ...r, status } : r)))
  }
  const share = n.people ? Math.round((n.joined / n.people) * 100) : 0
  return (
    <div className="grid gap-14">
      <dl className="tally">
        <div>
          <dt>People who came by</dt>
          <dd>{n.people.toLocaleString("en")}</dd>
          <dd>{n.visits.toLocaleString("en")} visits in all, {n.today} today</dd>
        </div>
        <div>
          <dt>Joined</dt>
          <dd className="text-gold">{n.joined.toLocaleString("en")}</dd>
          <dd>
            {share}% of the people, {n.joined_week} this week
          </dd>
        </div>
        <div>
          <dt>Notes on the wall</dt>
          <dd>{n.notes.toLocaleString("en")}</dd>
          <dd>
            <Link href="/wall" className="underline underline-offset-4">
              Go and read them
            </Link>
          </dd>
        </div>
      </dl>
      <div className="grid gap-10 lg:grid-cols-2">
        <Bars title="Visits, last 30 days" days={n.days} of="visits" />
        <Bars title="Joined, last 30 days" days={n.days} of="joined" />
      </div>
      <Post post={post} waiting={n.letters} add={(m) => setPost((l) => [...l, m])} fail={setError} />
      <section aria-labelledby="ask">
        <h2 id="ask" className="title-sm mb-5">
          {waiting.length ? `${waiting.length} asking to be let in` : "Nobody is waiting at the door"}
        </h2>
        <ul className="grid gap-px border border-[var(--line)] bg-[var(--line)]">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 bg-[var(--bg)] p-4">
              <span className="display min-w-40 text-lg">{r.tuffie || "Somebody"}</span>
              <span className="text-sm text-muted">
                {titleOf(r.game)}, {r.channel} · {ago(r.created_at)}
              </span>
              {r.note ? <span className="basis-full text-sm">{r.note}</span> : null}
              <span className="ml-auto flex gap-3">
                {r.status === "granted" ? <span className="self-center text-sm text-[var(--good)]">Let in</span> : null}
                {r.status !== "granted" ? (
                  <button type="button" className="btn btn-solid min-h-10 py-2" onClick={() => reply(r.id, "granted")}>
                    Let in
                  </button>
                ) : null}
                {r.status !== "declined" ? (
                  <button type="button" className="btn min-h-10 py-2" onClick={() => reply(r.id, "declined")}>
                    {r.status === "granted" ? "Close the door" : "Not this round"}
                  </button>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

/** Every conversation, the ones that wait for an answer first. */
function Post({ post, waiting, add, fail }: { post: Mail[]; waiting: number; add: (m: Mail) => void; fail: (e: string) => void }) {
  const talks = [...Map.groupBy(post, (m) => m.fan_id!)].sort(([, a], [, b]) => Number(a.at(-1)!.from_studio) - Number(b.at(-1)!.from_studio) || b.at(-1)!.created_at.localeCompare(a.at(-1)!.created_at))
  return (
    <section aria-labelledby="post">
      <h2 id="post" className="title-sm mb-5">
        {waiting ? `${waiting} waiting for an answer` : "Every letter is answered"}
      </h2>
      <ul className="grid gap-px border border-[var(--line)] bg-[var(--line)]">
        {talks.map(([fan, list]) => (
          <li key={fan} className="bg-[var(--bg)]">
            <details open={!list.at(-1)!.from_studio}>
              <summary className="cursor-pointer p-4">
                <span className="display text-lg">{list.findLast((m) => !m.from_studio)?.tuffie || "Somebody"}</span>{" "}
                <span className="text-sm text-muted">
                  {aboutName(list.findLast((m) => !m.from_studio)?.about ?? "")} · {ago(list.at(-1)!.created_at)}
                </span>
              </summary>
              <div className="grid gap-3 px-4 pb-5">
                {list.map((m) => (
                  <p key={m.id} className="mail-one mail-body" data-studio={m.from_studio || undefined}>
                    {m.body}
                  </p>
                ))}
                <form
                  className="flex flex-wrap gap-3"
                  onSubmit={async (e) => {
                    e.preventDefault()
                    const form = e.currentTarget
                    const made = await answerLetter(fan, String(new FormData(form).get("reply")).trim()).catch(() => "The reply did not go out. Try again.")
                    if (typeof made === "string") return fail(made)
                    form.reset()
                    add(made)
                  }}
                >
                  <textarea name="reply" className="field flex-1" rows={2} required minLength={2} maxLength={2000} aria-label="Your reply" placeholder="Reply as TT Games" />
                  <button className="btn btn-solid self-end">Reply</button>
                </form>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Bars({ title, days, of }: { title: string; days: Numbers["days"]; of: "visits" | "joined" }) {
  const top = Math.max(1, ...days.map((d) => d[of]))
  const [hot, setHot] = useState(-1)
  const short = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", timeZone: "UTC" })
  const d = days[hot]
  return (
    <figure>
      <figcaption className="mb-3 flex items-baseline justify-between gap-4">
        <span>{title}</span>
        <span className="text-sm text-muted" aria-live="polite">
          {d ? `${short(d.day)}: ${d[of]}` : `Most in a day: ${Math.max(0, ...days.map((x) => x[of]))}`}
        </span>
      </figcaption>
      <ol className="bars" onPointerLeave={() => setHot(-1)}>
        {days.map((x, i) => (
          <li key={x.day} data-hot={i === hot || undefined} onPointerEnter={() => setHot(i)} aria-label={`${short(x.day)}: ${x[of]}`}>
            <span style={{ height: `${(x[of] / top) * 100}%` }} />
          </li>
        ))}
      </ol>
      <p className="mt-2 flex justify-between text-xs text-dim" aria-hidden>
        <span>{days[0] ? short(days[0].day) : ""}</span>
        <span>Today</span>
      </p>
    </figure>
  )
}
