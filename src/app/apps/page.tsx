import { apps } from "@/data/shelf"
import { AppMark } from "@/components/app-mark"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Applications", description: "Tools TT Games builds next to the games." }

export default function Page() {
  return (
    <div>
      <header className="flex flex-wrap items-end gap-6">
        <AppMark className="w-16" />
        <div>
          <p className="kicker">TT Applications</p>
          <h1 className="title-lg mt-3">
            Tools, <span className="italic-serif text-gold">not games</span>
          </h1>
        </div>
      </header>
      <p className="lede mt-6 max-w-2xl text-muted">Each page says only what the folder or the repository description actually says.</p>
      <ol className="mt-14 border-t border-[var(--line)]">
        {apps.map((app, i) => (
          <li key={app.slug} className="reveal-up border-b border-[var(--line)]">
            <Link href={`/apps/${app.slug}`} className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-7 transition-colors hover:bg-[var(--bg-raise)] md:px-4">
              <span className="mono text-sm text-gold">{String(i + 1).padStart(2, "0")}</span>
              <span className="title-sm transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-2">{app.title}</span>
              <span className="kicker">{app.status}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
