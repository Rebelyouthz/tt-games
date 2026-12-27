// Commits per Waterdrop repository, in order of first commit. One series, so
// one hue (validated against the dark surface), no legend, value at the tip.
// It is a real <table>, so the table view and screen-reader reading are the chart itself.

const BAR = "oklch(0.66 0.13 232)"

export function CommitChart({ rows }: { rows: { repo: string; commits: number; span: string }[] }) {
  const max = Math.max(...rows.map((r) => r.commits))
  const total = rows.reduce((n, r) => n + r.commits, 0)
  return (
    <figure>
      <table className="w-full border-separate border-spacing-y-2 text-sm">
        <caption className="mb-4 text-left">
          <span className="kicker">Commits per repository</span>
          <span className="mt-1 block text-muted">In order of first commit · {total} across the six repositories with history</span>
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Repository and active months</th>
            <th scope="col">Commits</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.repo} className="group">
              <th scope="row" className="w-[42%] pr-4 text-left align-middle font-normal">
                <span className="mono block truncate text-[0.8rem] text-paper">{r.repo}</span>
                <span className="block text-xs text-dim">{r.span}</span>
              </th>
              <td className="align-middle">
                <div className="flex items-center gap-3" title={`${r.repo}: ${r.commits} commits, ${r.span}`}>
                  <div className="relative h-6 flex-1">
                    <div className="absolute inset-y-0 left-0 bg-white/[0.04] transition-colors group-hover:bg-white/[0.08]" style={{ width: "100%" }} />
                    <div
                      className="absolute inset-y-0 left-0 rounded-r-[4px] transition-[filter] group-hover:brightness-125"
                      style={{ width: `${Math.max(1.5, (r.commits / max) * 100)}%`, background: BAR }}
                    />
                  </div>
                  <span className="mono w-10 text-right text-paper tabular-nums">{r.commits}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
