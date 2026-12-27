"use client"

import { TuffieArt } from "@/components/tuffie"
import { keepsakes, postcard, trailGames, trips, type Keepsake } from "@/data/tuffie"
import { asset } from "@/lib/asset"
import { sendOff, type FanState, type Homecoming, type Stage } from "@/lib/fan"
import { useEffect, useRef, useState } from "react"

export function timeLeft(ms: number) {
  const min = Math.max(1, Math.ceil(ms / 60_000))
  return min < 60 ? `Back in ${min} min` : `Back in ${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`
}
const title = (id: string) => trailGames.find((g) => g.id === id)?.title ?? id
const view = (id: string) => asset(`/media/film/${id}-trailer.webp`)

export function Token({ k, found = true }: { k: Keepsake; found?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="token" data-found={found || undefined} aria-hidden>
      <path d={k.art} fillRule="evenodd" />
    </svg>
  )
}

/** Where to, and for how long. */
export function Trips({ fan, name, disabled }: { fan: FanState; name: string; disabled: boolean }) {
  const box = useRef<HTMLDialogElement>(null)
  const [game, setGame] = useState(trailGames[0].id)
  return (
    <>
      <button type="button" className="btn" disabled={disabled} onClick={() => box.current?.showModal()}>
        Send it out
      </button>
      <dialog ref={box} className="door trips" aria-labelledby="trips-title" onClick={(e) => e.target === box.current && box.current?.close()} data-lenis-prevent>
        <div className="grid gap-6 p-6 sm:p-9">
          <div className="flex items-start justify-between gap-6">
            <h2 id="trips-title" className="title-md">
              Where to, {name}?
            </h2>
            <button type="button" className="btn min-h-10 px-3 py-2" onClick={() => box.current?.close()} aria-label="Close">
              ✕
            </button>
          </div>
          <div className="trips-map" role="group" aria-label="Game">
            {trailGames.map((g) => {
              const have = keepsakes.filter((k) => k.game === g.id && fan.keeps.includes(k.id)).length
              return (
                <button key={g.id} type="button" aria-pressed={game === g.id} onClick={() => setGame(g.id)} style={{ backgroundImage: `url(${view(g.id)})` }}>
                  <span>
                    {g.title}
                    <small>{have} of 3 found</small>
                  </span>
                </button>
              )
            })}
          </div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {trips.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className="trips-go"
                  onClick={() => {
                    sendOff(game, t.id)
                    box.current?.close()
                  }}
                >
                  <strong>{t.name}</strong>
                  <span>{t.minutes < 60 ? `${t.minutes} minutes` : `${t.minutes / 60} hours`}</span>
                  <small>{t.line}</small>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  )
}

/** The card it carries through the door: where it was, what it thought, what it found. */
export function Postcard({ card, fan, stage, onClose }: { card: Homecoming; fan: FanState; stage: Stage; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    box.current?.showModal()
  }, [])
  const { tuffie, color } = fan.account!
  return (
    <dialog ref={box} className="postcard" aria-labelledby="card-title" onClose={onClose} onClick={(e) => e.target === box.current && box.current?.close()}>
      <div className="postcard-in">
        <div className="postcard-front" style={{ backgroundImage: `url(${view(card.game)})` }}>
          <TuffieArt stage={stage} color={color} wear={fan.wear} mood="happy" />
          <p id="card-title" className="display">
            Greetings from {title(card.game)}
          </p>
        </div>
        <div className="postcard-back">
          <p className="postcard-hand">{postcard(card.game, card.n)}</p>
          <p className="text-sm">{tuffie}</p>
          {card.found ? (
            <div className="postcard-found">
              <Token k={card.found} />
              <p>
                <strong>{card.found.name}</strong>
                <span>{card.found.line}</span>
              </p>
            </div>
          ) : null}
          <p className="mt-auto flex items-center justify-between gap-4 pt-4">
            <span>+{card.xp} sparks</span>
            <button type="button" className="btn" onClick={() => box.current?.close()} autoFocus>
              Put it on the shelf
            </button>
          </p>
        </div>
      </div>
    </dialog>
  )
}

export function Keepsakes({ fan }: { fan: FanState }) {
  return (
    <>
      <p className="mb-5 max-w-[60ch] text-muted">A long walk always comes home with something you do not have yet, as long as that game has something left to find.</p>
      <ul className="shelves">
        {trailGames.map((g) => (
          <li key={g.id}>
            <h3>{g.title}</h3>
            <ul>
              {keepsakes
                .filter((k) => k.game === g.id)
                .map((k) => {
                  const found = fan.keeps.includes(k.id)
                  return (
                    <li key={k.id} data-found={found || undefined}>
                      <Token k={k} found={found} />
                      <strong>{found ? k.name : "Not found"}</strong>
                      {found ? <span>{k.line}</span> : null}
                    </li>
                  )
                })}
            </ul>
          </li>
        ))}
      </ul>
    </>
  )
}
