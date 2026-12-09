import { letters } from "@/data/letters"
import { prettyDate } from "@/lib/dates"
import Link from "next/link"

/** The latest studio letters, as a public devlog. The full letters live in the inbox. */
export function Devlog() {
  return (
    <ol className="space-y-8">
      {letters.slice(0, 4).map((l) => (
        <li key={l.id} className="border-l border-[var(--line-strong)] pl-6">
          <time className="kicker" dateTime={l.date}>
            {prettyDate(l.date)}
          </time>
          <h3 className="display mt-2 text-2xl">{l.title}</h3>
          <p className="prose-measure mt-2 text-muted">{l.teaser}</p>
          <Link href="/inbox" className="nav-link mt-3 inline-block text-sm">
            Read the letter →
          </Link>
        </li>
      ))}
    </ol>
  )
}
