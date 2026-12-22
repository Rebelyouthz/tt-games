"use client"

import { TuffieArt } from "@/components/tuffie"
import { letters } from "@/data/letters"
import { playChime } from "@/lib/audio"
import { needs } from "@/data/tuffie"
import { careNow, moodOf, onReward, stageOf, useClock, useFan, type Reward } from "@/lib/fan"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

/**
 * The Tuffie in the corner. Before an account exists it is a warming egg; afterwards it is your
 * Tuffie. Rewards rise off it as "+xp" sparks, and it hops when it gets one.
 */
export function Companion() {
  const fan = useFan()
  const now = useClock()
  const path = usePathname()
  const [spark, setSpark] = useState<Reward | null>(null)

  useEffect(
    () =>
      onReward((r) => {
        playChime()
        setSpark(r)
        window.setTimeout(() => setSpark((s) => (s === r ? null : s)), 1800)
      }),
    [],
  )

  if (path.startsWith("/tuffie")) return null
  const { stage, progress } = stageOf(fan)
  const name = fan.account?.tuffie ?? "Your egg"
  const care = careNow(fan, now || fan.care.at)
  const want = fan.account && !care.asleep ? needs.find((n) => care[n.id] < 20) : undefined
  return (
    <Link
      href="/tuffie"
      className="companion"
      data-cursor={fan.account ? "Visit" : "Hatch"}
      aria-label={fan.account ? `${name}, your Tuffie: ${want ? want.low : stage.name}` : "Your Tuffie egg"}
    >
      <TuffieArt stage={stage.id} color={fan.account?.color ?? "gold"} crack={progress} mood={spark ? "happy" : fan.account ? moodOf(care) : "idle"} wear={fan.wear} soot={fan.account ? 1 - care.shine / 100 : 0} className="h-full w-full" />
      {want && !spark ? <span className="companion-want" aria-hidden /> : null}
      {spark ? (
        <span key={spark.at} className="companion-spark" aria-hidden>
          +{spark.xp}
        </span>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {spark ? `${spark.text}, plus ${spark.xp}` : ""}
      </span>
    </Link>
  )
}

/** Header link to the studio letters, with the unread count for Tuffie owners. */
export function InboxLink() {
  const fan = useFan()
  if (!fan.account) return null
  const unread = letters.filter((l) => !fan.letters.includes(l.id)).length
  return (
    <Link href="/inbox" className="relative grid size-10 place-items-center text-muted transition-colors hover:text-paper" aria-label={unread ? `Inbox, ${unread} unread` : "Inbox"}>
      <svg viewBox="0 0 24 24" className="size-[1.15rem] fill-none stroke-current" strokeWidth="1.6" aria-hidden>
        <path d="M3.5 6.5h17v11h-17z" />
        <path d="m3.5 7 8.5 6.5L20.5 7" />
      </svg>
      {unread ? (
        <span className="absolute top-1.5 right-1 grid min-w-4 place-items-center rounded-full bg-[var(--blood)] px-1 font-[family-name:var(--font-mono)] text-[0.6rem] leading-4 text-paper">{unread}</span>
      ) : null}
    </Link>
  )
}
