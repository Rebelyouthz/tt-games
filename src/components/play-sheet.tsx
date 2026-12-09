import { playSheets, type Meter } from "@/data/play"

function Bar({ meter, accent }: { meter: Meter; accent: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span>{meter.label}</span>
        <span className="text-gold">{meter.value}</span>
      </div>
      <div className="mt-1 h-2 bg-black/50">
        <div className="h-full" style={{ width: `${Math.max(4, meter.fill * 100)}%`, background: accent }} />
      </div>
      <p className="mt-1 text-xs text-muted">{meter.reading ? "Reading. " : ""}{meter.source}</p>
    </div>
  )
}

function Gauge({ meter, accent }: { meter: Meter; accent: string }) {
  const r = 36
  const c = 2 * Math.PI * r
  const dash = c * Math.max(0, Math.min(1, meter.fill))
  return (
    <div className="flex items-center gap-3">
      <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden>
        <circle cx="46" cy="46" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
        <circle
          cx="46"
          cy="46"
          r={r}
          fill="none"
          stroke={accent}
          strokeWidth="8"
          strokeDasharray={`${dash} ${c}`}
          strokeLinecap="butt"
          transform="rotate(-90 46 46)"
        />
      </svg>
      <div>
        <p className="text-sm">{meter.label}</p>
        <p className="text-gold">{meter.value}</p>
        <p className="text-xs text-muted">{meter.reading ? "Reading. " : ""}{meter.source}</p>
      </div>
    </div>
  )
}

export function PlaySheet({ id, accent }: { id: string; accent: string }) {
  const sheet = playSheets.find((item) => item.id === id)
  if (!sheet) return null
  return (
    <section className="grid gap-10 lg:grid-cols-[1fr_1.1fr]" aria-labelledby={`how-${id}`}>
      <div className="space-y-5">
        <p className="kicker">From the source</p>
        <h2 id={`how-${id}`} className="title-sm">
          How it <span className="italic-serif" style={{ color: accent }}>plays</span>
        </h2>
        {sheet.how.map((line) => (
          <p key={line.slice(0, 32)} className="prose-measure leading-relaxed text-muted">
            {line}
          </p>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="plate space-y-5 p-6">
          {sheet.bars.map((meter) => (
            <Bar key={meter.label} meter={meter} accent={accent} />
          ))}
        </div>
        <div className="plate space-y-4 p-6">
          {sheet.gauges.map((meter) => (
            <Gauge key={meter.label} meter={meter} accent={accent} />
          ))}
        </div>
        <div className="plate p-6 md:col-span-2">
          <p className="kicker">Genre, a reading</p>
          <p className="mt-2 text-sm">{sheet.genre.label}</p>
          <div className="relative mt-4 h-1.5 bg-black/50">
            <div className="absolute top-1/2 h-4 w-1 -translate-y-1/2" style={{ left: `${sheet.genre.at * 100}%`, background: accent }} />
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted">
            <span>Melee</span>
            <span>Bullet-hell</span>
          </div>
          <p className="mt-3 text-xs text-muted">{sheet.genre.note}</p>
        </div>
      </div>
    </section>
  )
}
