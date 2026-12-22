"use client"

import { MoltenText } from "@/components/fx"
import { TuffieArt } from "@/components/tuffie"
import { entries } from "@/data/catalog"
import { letters } from "@/data/letters"
import { cn } from "@/lib/cn"
import { colors, feed, hatch, pet, recolor, rules, signOut, stageOf, stages, useFan, type TuffieColor } from "@/lib/fan"
import Link from "next/link"
import { useState } from "react"

const today = () => new Date().toISOString().slice(0, 10)
const gameLink = (id: string) => (entries.find((e) => e.id === id)?.series === "waterdrop" ? `/games/waterdrop#${id === "core" ? "choose-your-form" : id}` : `/games/${id}`)
const gameTitle = (id: string) => entries.find((e) => e.id === id)?.title ?? id

export function TuffieDen() {
  const fan = useFan()
  return fan.account ? <Grown /> : <Unhatched />
}

/* ───────────── before the account: an egg warming in the forge ───────────── */

function Unhatched() {
  const fan = useFan()
  const { next, progress } = stageOf(fan)
  const [color, setColor] = useState<TuffieColor>("gold")
  const [wobble, setWobble] = useState(false)
  const shake = () => {
    setWobble(true)
    window.setTimeout(() => setWobble(false), 650)
  }
  return (
    <section className="wrap grid min-h-[100svh] items-center gap-12 pt-[calc(var(--header-h)+2rem)] pb-16 lg:grid-cols-[1fr_1.05fr]" aria-labelledby="den-title">
      <div className="forge mx-auto w-full max-w-[30rem]">
        <button type="button" className="block w-full" onClick={shake} aria-label="Nudge the egg" data-cursor="Nudge">
          <TuffieArt stage="egg" crack={progress} color={color} mood={wobble ? "happy" : "idle"} className="w-full" />
        </button>
      </div>
      <div>
        <p className="kicker">Your Tuffie</p>
        <h1 id="den-title" className="title-xl mt-5">
          <MoltenText text="Still" />{" "}
          <span className="italic-serif text-gold">
            <MoltenText text="an egg" />
          </span>
        </h1>
        <p className="lede mt-6 max-w-xl text-muted">
          Every studio account is a Tuffie: a little creature of molten gold from the TT mark. The egg warms while you follow the games. Name it and it hatches.
        </p>
        <Meter label="Warmth" value={fan.xp} max={next?.at ?? 40} note={fan.xp >= (next?.at ?? 40) ? "Warm enough. It is ready." : "Wishlist, like and watch to warm it faster."} />

        <form
          className="mt-10 grid max-w-xl gap-5"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            hatch(String(data.get("name") ?? ""), String(data.get("tuffie") ?? ""), color)
          }}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="kicker">Your name</span>
              <input className="field" name="name" autoComplete="nickname" maxLength={32} placeholder="Optional" />
            </label>
            <label className="grid gap-2">
              <span className="kicker">Name your Tuffie</span>
              <input className="field" name="tuffie" required maxLength={24} placeholder="Tuffie" />
            </label>
          </div>
          <Swatches value={color} onChange={setColor} />
          <div className="flex flex-wrap items-center gap-4">
            <button className="btn btn-solid">
              Hatch it <span className="arrow" aria-hidden>→</span>
            </button>
            <p className="text-sm text-dim">Saved in this browser. Your place in an alpha or beta round needs an account of its own.</p>
          </div>
        </form>
      </div>
    </section>
  )
}

/* ───────────── after: your Tuffie ───────────── */

function Grown() {
  const fan = useFan()
  const account = fan.account!
  const { stage, next, progress } = stageOf(fan)
  const [mood, setMood] = useState<"idle" | "happy">("idle")
  const [note, setNote] = useState("")
  const [leaving, setLeaving] = useState(false)
  const fedToday = fan.claimed.feed === today()
  const petsToday = Number(fan.claimed[`pet:${today()}`] ?? 0)
  const unread = letters.filter((l) => !fan.letters.includes(l.id)).length

  const cheer = (text: string) => {
    setMood("happy")
    setNote(text)
    window.setTimeout(() => setMood("idle"), 760)
  }

  return (
    <>
      <section className="wrap grid min-h-[92svh] items-center gap-12 pt-[calc(var(--header-h)+2rem)] pb-10 lg:grid-cols-[1fr_1.05fr]" aria-labelledby="den-title">
        <div className="forge mx-auto w-full max-w-[30rem]">
          <button
            type="button"
            className="block w-full"
            data-cursor="Pet"
            aria-label={`Pet ${account.tuffie}`}
            onClick={() => cheer(pet() ? `${account.tuffie} leans into it. +2` : `${account.tuffie} loves it, but has had enough pets for today.`)}
          >
            <TuffieArt stage={stage.id} color={account.color} mood={mood} className="w-full" title={`${account.tuffie}, a ${stage.name} Tuffie`} />
          </button>
        </div>
        <div>
          <p className="kicker">{account.name ? `${account.name}’s Tuffie` : "Your Tuffie"}</p>
          <h1 id="den-title" className="title-xl mt-5">
            <MoltenText text={account.tuffie} />
          </h1>
          <p className="mt-5 font-[family-name:var(--font-display)] text-2xl text-paper/90 italic">
            {stage.name}. <span className="text-muted">{stage.line}</span>
          </p>
          <Meter
            label={next ? `To ${next.name}` : "Fully grown"}
            value={next ? fan.xp - stage.at : 1}
            max={next ? next.at - stage.at : 1}
            note={next ? `${fan.xp} xp · ${next.at - fan.xp} more to ${next.name}` : `${fan.xp} xp. Nothing left to grow into.`}
            fill={progress}
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn btn-solid" disabled={fedToday} onClick={() => cheer(feed() ? `${account.tuffie} eats a spoon of molten gold. +12` : "Already fed today.")}>
              {fedToday ? "Fed today" : "Feed"}
            </button>
            <button type="button" className="btn" onClick={() => cheer(pet() ? `${account.tuffie} leans into it. +2` : `${account.tuffie} has had enough pets for today.`)}>
              Pet <span className="mono text-xs text-dim">{Math.min(petsToday, 5)}/5</span>
            </button>
            <Link className="btn" href="/inbox">
              Inbox {unread ? <span className="rounded-full bg-[var(--blood)] px-1.5 text-[0.65rem] text-paper">{unread}</span> : null}
            </Link>
          </div>
          <p className="mt-4 min-h-[1.5em] text-sm text-muted" aria-live="polite">
            {note}
          </p>
        </div>
      </section>

      <section className="wrap border-t border-[var(--line)] py-16" aria-labelledby="stages-title">
        <h2 id="stages-title" className="kicker mb-8">
          Stages
        </h2>
        <ol className="grid grid-cols-5 gap-2 sm:gap-6">
          {stages.map((s) => {
            const reached = fan.xp >= s.at
            return (
              <li key={s.id} className="text-center">
                <div className={cn("mx-auto max-w-[9rem] transition", reached ? "" : "silhouette")}>
                  <TuffieArt stage={s.id} color={account.color} crack={0} className="w-full" />
                </div>
                <p className={cn("mt-3 font-[family-name:var(--font-display)] text-lg", s.id === stage.id ? "text-gold" : reached ? "text-paper" : "text-dim")}>{s.name}</p>
                <p className="mono text-[0.68rem] text-dim">{s.at} xp</p>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="wrap grid gap-12 border-t border-[var(--line)] py-16 lg:grid-cols-3" aria-label="Your Tuffie in detail">
        <div>
          <h2 className="kicker mb-6">How it grows</h2>
          <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {rules.map((r) => (
              <li key={r.id} className="flex items-baseline justify-between gap-4 py-3">
                <span>
                  {r.text}
                  <span className="block text-xs text-dim">{r.how}</span>
                </span>
                <span className="mono text-sm text-gold">+{r.xp}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="kicker mb-6">Your games</h2>
          {fan.wishlist.length || fan.likes.length ? (
            <ul className="grid gap-2">
              {Array.from(new Set([...fan.wishlist, ...fan.likes])).map((id) => (
                <li key={id}>
                  <Link href={gameLink(id)} className="flex items-center justify-between gap-3 border border-[var(--line)] px-4 py-3 transition-colors hover:border-[var(--gold)]">
                    <span className="font-[family-name:var(--font-display)] text-lg">{gameTitle(id)}</span>
                    <span className="mono text-xs text-dim">
                      {fan.wishlist.includes(id) ? "◆ wishlist" : ""} {fan.likes.includes(id) ? "♥ like" : ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Nothing yet. Wishlist or like a game and it shows up here.</p>
          )}
          <Link href="/games" className="btn mt-6">
            Find games <span className="arrow" aria-hidden>→</span>
          </Link>
        </div>

        <div>
          <h2 className="kicker mb-6">Latest sparks</h2>
          {fan.log.length ? (
            <ul className="grid gap-2">
              {fan.log.slice(0, 7).map((r) => (
                <li key={r.at} className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-muted">{r.text}</span>
                  <span className="mono text-gold">+{r.xp}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">No sparks yet.</p>
          )}
          <div className="mt-12">
            <Swatches value={account.color} onChange={recolor} />
          </div>
          <div className="mt-12">
            {leaving ? (
              <div className="grid gap-3 border border-[var(--blood)] p-4">
                <p className="text-sm">This clears {account.tuffie}, your wishlist and your likes from this browser.</p>
                <div className="flex gap-3">
                  <button type="button" className="btn btn-solid" onClick={signOut}>
                    Clear it
                  </button>
                  <button type="button" className="btn" onClick={() => setLeaving(false)} autoFocus>
                    Keep {account.tuffie}
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="nav-link text-sm" onClick={() => setLeaving(true)}>
                Sign out and clear this browser
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

/* ───────────── parts ───────────── */

function Meter({ label, value, max, note, fill }: { label: string; value: number; max: number; note: string; fill?: number }) {
  const f = Math.max(0, Math.min(1, fill ?? value / Math.max(1, max)))
  return (
    <div className="mt-8 max-w-xl">
      <div className="flex items-baseline justify-between">
        <span className="kicker">{label}</span>
        <span className="mono text-sm text-gold">{Math.round(f * 100)}%</span>
      </div>
      <div className="meter mt-3" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(f * 100)}>
        <span style={{ width: `${Math.max(2, f * 100)}%` }} />
      </div>
      <p className="mt-2 text-sm text-dim">{note}</p>
    </div>
  )
}

function Swatches({ value, onChange }: { value: TuffieColor; onChange: (c: TuffieColor) => void }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-3">
      <legend className="kicker mb-3">Colour</legend>
      {colors.map((c) => (
        <label key={c.id} className="swatch" data-color={c.id}>
          <input type="radio" name="tuffie-color" value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} className="sr-only" />
          <span aria-hidden className="swatch-dot" />
          <span className="text-sm">{c.name}</span>
        </label>
      ))}
    </fieldset>
  )
}
