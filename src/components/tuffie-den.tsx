"use client"

import "./trips.css"
import { MoltenText } from "@/components/fx"
import { SignIn } from "@/components/sign-in"
import { TuffieArt, Worn } from "@/components/tuffie"
import { Keepsakes, Postcard, Trips, timeLeft } from "@/components/trips"
import { entries } from "@/data/catalog"
import { letters } from "@/data/letters"
import { badges, dishes, errands, keepsakes, needs, owns, rooms, temperOf, trail, trailGames, wardrobe, type Slot, type Wear } from "@/data/tuffie"
import { asset } from "@/lib/asset"
import { cn } from "@/lib/cn"
import { buy, callBack, careNow, checkIn, colors, feed, hatch, moodOf, moveTo, pet, polish, putOn, recolor, rules, signOut, sleep, stageOf, stages, today, useClock, useFan, welcome, type FanState, type Homecoming, type TuffieColor } from "@/lib/fan"
import { clearBrowser, forgetMe, leave, useStudio } from "@/lib/studio"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

const GoldRain = dynamic(() => import("@/components/gold-rain").then((m) => m.GoldRain), { ssr: false })

const gameLink = (id: string) => (entries.find((e) => e.id === id)?.series === "waterdrop" ? `/games/waterdrop#${id === "core" ? "choose-your-form" : id}` : `/games/${id}`)
const gameTitle = (id: string) => entries.find((e) => e.id === id)?.title ?? id

export function TuffieDen() {
  const fan = useFan()
  return fan.account ? <Den /> : <Unhatched />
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
    <section className="wrap grid min-h-[100svh] items-center gap-10 pt-[calc(var(--header-h)+2rem)] pb-16 lg:grid-cols-[1fr_1.05fr]" aria-labelledby="den-title">
      <div className="mx-auto w-full max-w-[26rem]">
        <button type="button" className="block w-full" onClick={shake} aria-label="Nudge the egg" data-cursor="Nudge">
          <TuffieArt stage="egg" crack={progress} color={color} mood={wobble ? "happy" : "idle"} className="w-full" />
        </button>
      </div>
      <div>
        <h1 id="den-title" className="title-xl">
          <MoltenText text="Still" />{" "}
          <span className="italic-serif text-gold">
            <MoltenText text="an egg" />
          </span>
        </h1>
        <p className="lede mt-5 max-w-xl text-muted">
          Every studio account is a Tuffie: a little creature of molten gold. Name it and it hatches. Then it wants food, a polish and something nice to wear, and now and then it goes out into one of the games and brings you something back.
        </p>
        <Meter label="Warmth" value={fan.xp} max={next?.at ?? 40} note={fan.xp >= (next?.at ?? 40) ? "Warm enough. It is ready." : "It will hatch cold too. It just complains more."} />

        <form
          className="mt-8 grid max-w-xl gap-5"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            hatch(String(data.get("name") ?? ""), String(data.get("tuffie") ?? ""), color)
          }}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm text-muted">Name your Tuffie</span>
              <input className="field" name="tuffie" required maxLength={24} placeholder="Tuffie" />
            </label>
            <label className="grid gap-2">
              <span className="text-sm text-muted">Your name (optional)</span>
              <input className="field" name="name" autoComplete="nickname" maxLength={32} />
            </label>
          </div>
          <Swatches value={color} onChange={setColor} />
          <button className="btn btn-solid justify-self-start">Hatch it</button>
        </form>
        <div className="mt-8 max-w-xl border-t border-[var(--line)] pt-6">
          <SignIn lead="Already have one? Sign in and it comes to you." />
        </div>
      </div>
    </section>
  )
}

/* ───────────── the den ───────────── */

function Den() {
  const fan = useFan()
  const now = useClock()
  const account = fan.account!
  const care = careNow(fan, now || fan.care.at)
  const { stage, next, progress } = stageOf(fan)
  const [happy, setHappy] = useState(false)
  const [note, setNote] = useState("")
  const [playing, setPlaying] = useState(false)
  const rain = useRef<HTMLDialogElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const rub = useRef<{ x: number; y: number; far: number; all: number } | null>(null)
  const mood = happy ? "happy" : moodOf(care)
  const name = account.tuffie
  const room = rooms.find((r) => r.id === fan.room) ?? rooms[0]
  const want = needs.find((n) => care[n.id] < 20)
  const temper = temperOf(fan)
  const out = fan.away
  const there = out ? trailGames.find((g) => g.id === out.game) : undefined
  const back = Boolean(out && now >= out.until)
  const [card, setCard] = useState<Homecoming | null>(null)

  useEffect(checkIn, [])

  const say = (text: string, cheer = true) => {
    setNote(text)
    if (!cheer) return
    setHappy(true)
    window.setTimeout(() => setHappy(false), 760)
  }
  const touch = () => {
    if (care.asleep) {
      sleep(false)
      return say(`${name} is up, and pretends it was never asleep.`)
    }
    say(pet() ? `${name} leans into it.` : `${name} loves it, but has had enough pets for today.`)
  }
  const shine = (n: number) => {
    if (care.asleep) return
    if (polish(n)) say(`You can see your face in ${name} now.`)
    else if (care.shine > 96) setNote(`${name} cannot get any shinier.`)
    else setNote("The soot is coming off.")
  }

  return (
    <>
      <section className="den wrap" aria-labelledby="den-title">
        <div className="den-room" data-room={room.id} data-out={out ? "" : undefined}>
          {out ? (
            // The window shows where it is, and it is in there somewhere.
            <div className="den-view den-away" style={{ backgroundImage: `url(${asset(`/media/film/${out.game}-trailer.webp`)})` }}>
              <TuffieArt stage={stage.id} color={account.color} wear={fan.wear} mood="happy" className="den-tiny" />
            </div>
          ) : room.view ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset(room.view)} alt="" className="den-view" />
          ) : (
            <div className="den-view den-forge" />
          )}
          <ul className="vials" aria-label={`How ${name} is doing`}>
            {needs.map((n) => (
              <li key={n.id} data-low={care[n.id] < 20 || undefined}>
                <span className="vial" role="meter" aria-label={n.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(care[n.id])}>
                  <span style={{ height: `${Math.max(4, care[n.id])}%` }} data-need={n.id} />
                </span>
                <span>{n.name}</span>
              </li>
            ))}
          </ul>
          {out ? (
            <button type="button" className="den-door" data-back={back || undefined} disabled={!back} onClick={() => setCard(welcome())}>
              <svg viewBox="0 0 120 168" aria-hidden>
                <path d="M10 166V62a50 50 0 0 1 100 0v104z" fill="oklch(0.3 0.06 45)" stroke="var(--gold)" strokeWidth="4" />
                <path d="M34 166V34M60 166V13M86 166V34" stroke="oklch(0.2 0.04 45)" strokeWidth="3" />
                <circle cx="93" cy="102" r="6" fill="var(--gold-2)" />
              </svg>
              <span>{back ? "Open the door" : timeLeft(out.until - now)}</span>
            </button>
          ) : null}
          <button
            type="button"
            hidden={Boolean(out)}
            className="den-pet"
            data-cursor={care.asleep ? "Wake" : care.shine < 90 ? "Rub" : "Pet"}
            aria-label={care.asleep ? `Wake ${name}` : `Pet ${name}`}
            onClick={() => {
              const wasRub = (rub.current?.all ?? 0) > 60
              rub.current = null
              if (!wasRub) touch()
            }}
            onPointerDown={(e) => (rub.current = { x: e.clientX, y: e.clientY, far: 0, all: 0 })}
            onPointerMove={(e) => {
              const r = rub.current
              if (!r || !e.buttons) return
              const d = Math.hypot(e.clientX - r.x, e.clientY - r.y)
              r.x = e.clientX
              r.y = e.clientY
              r.far += d
              r.all += d
              if (r.far > 90) {
                r.far = 0
                shine(5)
              }
            }}
          >
            <TuffieArt stage={stage.id} color={account.color} mood={mood} wear={fan.wear} soot={1 - care.shine / 100} className="w-full" title={`${name}, a ${stage.name} Tuffie`} />
          </button>
          {care.asleep ? (
            <span className="den-zzz" aria-hidden>
              z<i>z</i>
              <b>z</b>
            </span>
          ) : null}
          <p className="den-say" aria-live="polite">
            {out ? (back ? `Somebody is knocking.` : `${name} is out in ${there?.title}.`) : note || (care.asleep ? `${name} is asleep. Tap to wake it.` : want ? `${name} ${want.low}.` : temper && now ? `“${temper.talk[Math.floor(now / 90_000) % 3]}”` : `${name} is doing fine.`)}
          </p>
        </div>

        <div className="den-side">
          <h1 id="den-title" className="title-lg">
            <MoltenText text={name} />
          </h1>
          <p className="mt-2 text-muted">
            <span className="text-gold">{stage.name}</span> · {stage.line}
          </p>
          {temper ? (
            <p className="mt-1 text-muted">
              <span className="text-gold">{temper.name}</span> · {temper.line}
            </p>
          ) : null}
          <Meter
            label={next ? `To ${next.name}` : "Fully grown"}
            value={next ? fan.xp - stage.at : 1}
            max={next ? next.at - stage.at : 1}
            note={next ? `${next.at - fan.xp} xp to go` : `${fan.xp} xp. Nothing left to grow into.`}
            fill={progress}
          />
          <dl className="den-stats">
            <div>
              <dt>Sparks</dt>
              <dd className="text-gold">{fan.sparks}</dd>
            </div>
            <div>
              <dt>Days in a row</dt>
              <dd>{fan.streak.days}</dd>
            </div>
            <div>
              <dt>Gems</dt>
              <dd>
                {fan.gems.length}/{trailGames.length}
              </dd>
            </div>
          </dl>

          {out ? (
            <div className="den-care">
              {back ? (
                <button type="button" className="btn btn-solid" onClick={() => setCard(welcome())}>
                  Open the door
                </button>
              ) : (
                <>
                  <Link href={there?.href ?? "/games"} className="btn btn-solid">
                    Go and wave at it
                  </Link>
                  <button type="button" className="btn" onClick={() => (callBack(), setNote(`${name} came straight back. A little offended.`))}>
                    Call it home
                  </button>
                </>
              )}
            </div>
          ) : null}
          <div className="den-care" hidden={Boolean(out)}>
            <button type="button" className="btn btn-solid" popoverTarget="den-menu" disabled={care.asleep}>
              Feed
            </button>
            <button
              type="button"
              className="btn"
              disabled={care.asleep}
              onClick={() => {
                setPlaying(true)
                rain.current?.showModal()
              }}
            >
              Play Gold Rain
            </button>
            <button type="button" className="btn" disabled={care.asleep || care.shine > 96} onClick={() => shine(25)}>
              Polish
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                sleep(!care.asleep)
                say(care.asleep ? `${name} is up.` : `${name} is out like a lantern.`, care.asleep)
              }}
            >
              {care.asleep ? "Wake" : "Sleep"}
            </button>
            <Trips fan={fan} name={name} disabled={care.asleep} />
          </div>
          <div ref={menu} id="den-menu" popover="auto" className="den-menu" aria-label="What is there to eat">
            <p className="display text-xl">Tonight’s menu</p>
            <ul>
              {dishes.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    disabled={fan.sparks < d.price}
                    onClick={() => {
                      const problem = feed(d.id)
                      menu.current?.hidePopover()
                      say(problem ?? `${name} eats the ${d.name.toLowerCase()} in one go.`, !problem)
                    }}
                  >
                    <span>
                      {d.name}
                      <small>{d.line}</small>
                    </span>
                    <span className="text-gold">{d.price || "Free"}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Dresser fan={fan} />

      {card ? <Postcard card={card} fan={fan} stage={stage.id} onClose={() => (setCard(null), say(`${name} is home.`))} /> : null}

      <dialog ref={rain} className="rain-dialog" aria-label="Gold Rain" onClose={() => setPlaying(false)} data-lenis-prevent>
        {playing ? <GoldRain onClose={() => rain.current?.close()} /> : null}
      </dialog>
    </>
  )
}

/* ───────────── the dresser: seven drawers ───────────── */

function Drawer({ title, note, open, children }: { title: string; note: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="drawer" open={open}>
      <summary>
        <span className="display text-xl md:text-2xl">{title}</span>
        <span className="drawer-knob" aria-hidden />
        <span className="text-sm text-muted">{note}</span>
      </summary>
      <div className="drawer-in">{children}</div>
    </details>
  )
}

const slots: { id: Slot; name: string }[] = [
  { id: "head", name: "Head" },
  { id: "face", name: "Face" },
  { id: "neck", name: "Neck" },
]
const wonBy = (w: Wear) => (w.won?.by === "trail" ? `Finish the ${gameTitle(w.won.game === "waterdrop" ? "core" : w.won.game)} trail` : w.won?.by === "streak" ? `${w.won.days} days in a row` : "Find all six gems")

function Dresser({ fan }: { fan: FanState }) {
  const account = fan.account!
  const { stage } = stageOf(fan)
  const { email } = useStudio()
  const [leaving, setLeaving] = useState(false)
  const [trouble, setTrouble] = useState("")
  const list = errands(today())
  const counts = fan.day.date === today() ? fan.day.counts : {}
  const pages = fan.day.date === today() ? fan.day.pages.length : 0
  const progress = (id: string) => (id === "pages" ? pages : (counts[id] ?? 0))
  const done = list.filter((e) => progress(e.id) >= e.need).length
  const unread = letters.filter((l) => !fan.letters.includes(l.id)).length
  const mine = wardrobe.filter((w) => owns(fan, w)).length
  const got = badges.filter((b) => b.has(fan, stage.id)).length

  return (
    <section className="wrap dresser" aria-label={`${account.tuffie}’s things`}>
      <Drawer title="Today’s errands" note={`${done} of ${list.length} done`} open>
        <ul className="grid gap-3 md:grid-cols-3">
          {list.map((e) => {
            const n = Math.min(e.need, progress(e.id))
            const full = n >= e.need
            const body = (
              <>
                <span className="display text-lg">{e.text}</span>
                <span className="mt-auto flex items-baseline justify-between gap-3 text-sm text-muted">
                  <span>{full ? "Done" : e.need > 1 ? `${n} of ${e.need}` : "Not yet"}</span>
                  <span className="text-gold">+{e.pay}</span>
                </span>
                <span className="errand-bar" aria-hidden style={{ scale: `${n / e.need} 1` }} />
              </>
            )
            return (
              <li key={e.id} className="errand" data-done={full || undefined}>
                {e.href && !full ? <Link href={e.href}>{body}</Link> : <div>{body}</div>}
              </li>
            )
          })}
        </ul>
        <p className="mt-4 text-sm text-dim">Three new ones every day. Everybody gets the same three.</p>
      </Drawer>

      <Drawer title="Game trails" note={`${fan.gems.length} of ${trailGames.length} gems found`}>
        <p className="mb-5 max-w-[60ch] text-muted">Every game page hides a red gem from the TT mark. Visit the page, watch the trailer, find the gem, and the game gives {account.tuffie} something to wear.</p>
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {trailGames.map((g) => {
            const t = trail(fan, g.id)
            const prize = wardrobe.find((w) => w.won?.by === "trail" && w.won.game === g.id)
            return (
              <li key={g.id}>
                <Link href={g.href} className="trail">
                  <span className="display text-lg">{g.title}</span>
                  <span className="trail-steps">
                    {(["visit", "watch", "gem"] as const).map((s) => (
                      <span key={s} data-on={t[s] || undefined}>
                        <i aria-hidden />
                        {{ visit: "Visited", watch: "Watched", gem: "Gem" }[s]}
                        <span className="sr-only">{t[s] ? ": done" : ": not yet"}</span>
                      </span>
                    ))}
                  </span>
                  <span className="text-sm text-dim">{t.gem ? `Prize: ${prize?.name}` : `Hint: ${g.hint}`}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Drawer>

      <Drawer title="From its travels" note={`${fan.keeps.length} of ${keepsakes.length} keepsakes`}>
        <Keepsakes fan={fan} />
      </Drawer>

      <Drawer title="Wardrobe" note={`${mine} of ${wardrobe.length} pieces`}>
        {slots.map((s) => (
          <div key={s.id} className="mb-7 last:mb-0">
            <h3 className="mb-3 text-sm text-muted">{s.name}</h3>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {wardrobe
                .filter((w) => w.slot === s.id)
                .map((w) => {
                  const have = owns(fan, w)
                  const on = fan.wear[w.slot] === w.id
                  const price = w.price ?? 0
                  return (
                    <li key={w.id}>
                      <button type="button" className="piece" aria-pressed={on} disabled={!have && (!price || fan.sparks < price)} data-have={have || undefined} onClick={() => (have ? putOn(w.id) : buy(w.id) && putOn(w.id))}>
                        <svg viewBox={w.slot === "neck" ? "36 150 128 84" : w.slot === "face" ? "36 92 128 84" : "28 -10 144 110"} aria-hidden>
                          <Worn id={w.id} />
                        </svg>
                        <span>{w.name}</span>
                        <small>{on ? "On" : have ? "Put on" : price ? `${price} sparks` : wonBy(w)}</small>
                      </button>
                    </li>
                  )
                })}
            </ul>
          </div>
        ))}
        <Swatches value={account.color} onChange={recolor} />
      </Drawer>

      <Drawer title="Rooms with a view" note={rooms.find((r) => r.id === fan.room)?.name ?? ""}>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {rooms.map((r) => {
            const have = !r.price || fan.owned.includes(r.id)
            const here = fan.room === r.id
            return (
              <li key={r.id}>
                <button type="button" className="view" aria-pressed={here} disabled={!have && fan.sparks < r.price} onClick={() => (have ? moveTo(r.id) : buy(r.id) && moveTo(r.id))}>
                  {r.view ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={asset(r.view)} alt="" loading="lazy" />
                  ) : (
                    <span className="den-forge" />
                  )}
                  <span>
                    {r.name}
                    <small>{here ? "You are here" : have ? "Move in" : `${r.price} sparks`}</small>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </Drawer>

      <Drawer title="Growing up" note={`${got} of ${badges.length} badges`}>
        <ol className="grid grid-cols-5 gap-2 sm:gap-6">
          {stages.map((s) => {
            const reached = fan.xp >= s.at
            return (
              <li key={s.id} className="text-center">
                <div className={cn("mx-auto max-w-[7rem]", !reached && "silhouette")}>
                  <TuffieArt stage={s.id} color={account.color} className="w-full" />
                </div>
                <p className={cn("display mt-2 text-sm sm:text-lg", s.id === stage.id ? "text-gold" : reached ? "text-paper" : "text-dim")}>{s.name}</p>
                <p className="text-xs text-dim">{s.at} xp</p>
              </li>
            )
          })}
        </ol>
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <ul className="grid content-start gap-3 sm:grid-cols-2">
            {badges.map((b) => (
              <li key={b.id} className="badge" data-on={b.has(fan, stage.id) || undefined}>
                <i aria-hidden />
                <span>
                  {b.name}
                  <small>{b.line}</small>
                </span>
              </li>
            ))}
          </ul>
          <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {rules.map((r) => (
              <li key={r.id} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
                <span>
                  {r.text} <span className="text-dim">· {r.how}</span>
                </span>
                <span className="text-gold">+{r.xp}</span>
              </li>
            ))}
          </ul>
        </div>
      </Drawer>

      <Drawer title="Your account" note={email ?? "Kept in this browser"}>
        <div className="grid gap-10 lg:grid-cols-3">
          <div>
            <h3 className="mb-3 text-sm text-muted">Your games</h3>
            {fan.wishlist.length || fan.likes.length ? (
              <ul className="grid gap-2">
                {Array.from(new Set([...fan.wishlist, ...fan.likes])).map((id) => (
                  <li key={id}>
                    <Link href={gameLink(id)} className="flex items-center justify-between gap-3 border border-[var(--line)] px-4 py-3 hover:border-[var(--gold)]">
                      <span className="display text-lg">{gameTitle(id)}</span>
                      <span className="text-xs text-dim">{[fan.wishlist.includes(id) && "wishlist", fan.likes.includes(id) && "liked"].filter(Boolean).join(", ")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">Wishlist or like a game and it lands here.</p>
            )}
            <Link href="/inbox" className="btn mt-4">
              Inbox{unread ? `, ${unread} unread` : ""}
            </Link>
          </div>
          <div>
            <h3 className="mb-3 text-sm text-muted">Latest</h3>
            <ul className="grid gap-2">
              {fan.log.slice(0, 7).map((r, i) => (
                <li key={`${r.at}-${i}`} className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-muted">{r.text}</span>
                  <span className="text-gold">+{r.xp}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SignIn lead={`Sign in and ${account.tuffie} follows you to your phone.`} />
            <div className="mt-6">
              {leaving ? (
                <div className="grid gap-3 border border-[var(--blood)] p-4">
                  <p className="text-sm">{email ? `You are signed out here. ${account.tuffie} stays on your account and comes back when you sign in.` : `This clears ${account.tuffie}, your wishlist, your notes and your unsent letters from this browser. There is no copy anywhere else.`}</p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      className="btn btn-solid"
                      onClick={async () => {
                        await leave()
                        if (!email) clearBrowser()
                        signOut()
                      }}
                    >
                      {email ? "Sign out" : "Clear it"}
                    </button>
                    {email ? (
                      <button
                        type="button"
                        className="btn"
                        onClick={async () => {
                          if (!window.confirm(`Delete the account for good? ${account.tuffie}, your notes, your letters and your requests are erased. This cannot be undone.`)) return
                          const problem = await forgetMe().catch(() => "The studio could not be reached. Nothing was deleted.")
                          if (problem) return setTrouble(problem)
                          clearBrowser()
                          signOut()
                        }}
                      >
                        Delete the account
                      </button>
                    ) : null}
                    <button type="button" className="btn" onClick={() => setLeaving(false)} autoFocus>
                      Stay
                    </button>
                  </div>
                  {trouble ? (
                    <p role="alert" className="text-sm">
                      {trouble}
                    </p>
                  ) : null}
                </div>
              ) : (
                <button type="button" className="text-sm text-muted underline underline-offset-4 hover:text-paper" onClick={() => setLeaving(true)}>
                  {email ? "Sign out" : "Clear this browser"}
                </button>
              )}
            </div>
          </div>
        </div>
      </Drawer>
    </section>
  )
}

/* ───────────── parts ───────────── */

function Meter({ label, value, max, note, fill }: { label: string; value: number; max: number; note: string; fill?: number }) {
  const f = Math.max(0, Math.min(1, fill ?? value / Math.max(1, max)))
  return (
    <div className="mt-6 max-w-xl">
      <div className="flex items-baseline justify-between text-sm">
        <span>{label}</span>
        <span className="text-dim">{note}</span>
      </div>
      <div className="meter mt-2" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(f * 100)}>
        <span style={{ width: `${Math.max(2, f * 100)}%` }} />
      </div>
    </div>
  )
}

function Swatches({ value, onChange }: { value: TuffieColor; onChange: (c: TuffieColor) => void }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-3">
      <legend className="mb-3 text-sm text-muted">Colour</legend>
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
