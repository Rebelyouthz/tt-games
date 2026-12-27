import { asset } from "@/lib/asset"
import type { CSSProperties } from "react"

/** Each app's sign: a small moving picture of the one thing it does. All of it is CSS, and it stands still with the motion switch. */
export function AppMark({ slug, className = "" }: { slug: string; className?: string }) {
  return (
    <span className={`mark mark-${slug} ${className}`} aria-hidden>
      {art[slug]}
    </span>
  )
}

const url = (p: string) => ({ backgroundImage: `url(${asset(p)})` }) as CSSProperties

const art: Record<string, React.ReactNode> = {
  clipper: (
    <span className="mk-film" style={url("/media/loops/zero-point-s.webp")}>
      <i style={url("/media/loops/zero-point-s.webp")} />
    </span>
  ),
  spright: <span className="mk-kick" style={url("/media/apps/father-kick.avif")} />,
  gungvagen: (
    <span className="mk-scale">
      <svg viewBox="0 0 200 120">
        <g className="mk-lean">
          <rect x="22" y="62" width="156" height="11" rx="5.5" fill="oklch(0.3 0.01 90)" stroke="var(--accent)" strokeWidth="2" />
          <path className="mk-paper" d="M128 60 l34 0 l-5 -9 l-34 0 z" fill="var(--paper)" />
        </g>
        <circle cx="100" cy="87" r="13" fill="var(--accent)" />
        <circle cx="100" cy="87" r="4.5" fill="oklch(0.2 0.02 90)" />
        <path d="M14 101h172" stroke="var(--line-strong)" strokeWidth="2" />
      </svg>
    </span>
  ),
  skepnad: (
    <span className="mk-faces">
      {["dragon", "astronaut", "pirate"].map((f, i) => (
        <i key={f} style={{ ...url(`/media/apps/skepnad-${f}-s.webp`), animationDelay: `${i * -3}s` }} />
      ))}
    </span>
  ),
  "ai-detector": (
    <span className="mk-glass" style={url("/media/loops/abyssal-slime-s.webp")}>
      <i />
    </span>
  ),
  "the-maker": (
    <span className="mk-reels">
      {[
        ["Rhythm", "Cozy farm", "Card tactics", "Rhythm"],
        ["with fluids", "with voxels", "with sound", "with fluids"],
      ].map((words, i) => (
        <i key={i}>
          <b>
            {words.map((w, k) => (
              <span key={k}>{w}</span>
            ))}
          </b>
        </i>
      ))}
    </span>
  ),
}
