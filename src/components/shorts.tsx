import { LoopVideo } from "@/components/media"
import { shorts, type Short } from "@/data/shorts"
import { cn } from "@/lib/cn"
import Link from "next/link"

/**
 * A rail of vertical highlights, the format they are posted in. Each loops only while it is on
 * screen; the rail swipes natively and snaps to a card.
 */
export function Shorts({ games, link = true, className }: { games?: string[]; link?: boolean; className?: string }) {
  const list = games ? shorts.filter((s) => games.includes(s.game)) : shorts
  if (!list.length) return null
  return (
    <ul className={cn("shorts", className)} aria-label="Highlights">
      {list.map((s) => (
        <li key={s.id}>{link ? <ShortCard short={s} href={s.href} /> : <ShortCard short={s} />}</li>
      ))}
    </ul>
  )
}

function ShortCard({ short, href }: { short: Short; href?: string }) {
  const body = (
    <>
      <div className="frame relative aspect-[9/16] overflow-hidden bg-[var(--bg-sunk)]">
        <LoopVideo base={`/media/shorts/${short.id}`} label={`${short.title} highlight`} />
      </div>
      <p className="mt-3 flex items-baseline justify-between gap-3">
        <span className="font-[family-name:var(--font-display)] text-lg">{short.title}</span>
        {href ? <span className="kicker text-dim">Open →</span> : null}
      </p>
    </>
  )
  return href ? (
    <Link href={href} className="group block" data-cursor="Open">
      {body}
    </Link>
  ) : (
    <div>{body}</div>
  )
}
