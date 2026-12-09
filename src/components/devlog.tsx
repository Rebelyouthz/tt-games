"use client"

import { useStudio } from "@/components/studio"

export function Devlog() {
  const { root } = useStudio()
  if (root.desk.devlog.length === 0) return <p className="text-muted">No devlog posts yet. They are written from the desk and appear here without a rebuild.</p>
  return (
    <ol className="space-y-8">
      {root.desk.devlog.map((entry) => (
        <li key={entry.id} className="border-l border-[var(--line-strong)] pl-6">
          <time className="kicker" dateTime={new Date(entry.at).toISOString()}>
            {new Date(entry.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
          </time>
          <h3 className="display mt-2 text-2xl">{entry.title}</h3>
          <p className="prose-measure mt-2 text-muted">{entry.body}</p>
        </li>
      ))}
    </ol>
  )
}
