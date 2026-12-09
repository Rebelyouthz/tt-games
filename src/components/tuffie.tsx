"use client"

import { cn } from "@/lib/cn"
import type { Stage, TuffieColor } from "@/lib/fan"
import { useId } from "react"

/** Three stops per colour: highlight, body, shade. */
const palettes: Record<TuffieColor, [string, string, string]> = {
  gold: ["oklch(0.95 0.07 88)", "oklch(0.8 0.13 78)", "oklch(0.5 0.12 52)"],
  blood: ["oklch(0.84 0.1 30)", "oklch(0.57 0.19 27)", "oklch(0.3 0.11 25)"],
  ember: ["oklch(0.93 0.1 75)", "oklch(0.72 0.17 48)", "oklch(0.42 0.14 35)"],
  water: ["oklch(0.93 0.06 220)", "oklch(0.7 0.13 232)", "oklch(0.38 0.1 250)"],
  moss: ["oklch(0.92 0.09 135)", "oklch(0.68 0.14 140)", "oklch(0.36 0.09 150)"],
}

const scaleFor: Record<Stage, number> = { egg: 1, spark: 0.74, drip: 0.88, molten: 0.97, crowned: 1 }

/**
 * A Tuffie: a little creature of molten metal, shaped like the drops of the TT mark.
 * Pure SVG and CSS. It bobs, blinks and hops when happy, and holds still under reduced motion.
 */
export function TuffieArt({
  stage,
  color = "gold",
  mood = "idle",
  crack = 0,
  className,
  title,
}: {
  stage: Stage
  color?: TuffieColor
  mood?: "idle" | "happy" | "sleep"
  /** Egg only: how close it is to hatching, 0–1. More cracks as it warms. */
  crack?: number
  className?: string
  title?: string
}) {
  const uid = useId().replace(/:/g, "")
  const [hi, mid, lo] = palettes[color]
  const s = scaleFor[stage]
  const hot = stage === "molten" || stage === "crowned"
  return (
    <svg
      viewBox="0 0 200 230"
      className={cn("tuffie", className)}
      data-mood={mood}
      data-stage={stage}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <radialGradient id={`b${uid}`} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.45" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </radialGradient>
        <radialGradient id={`a${uid}`}>
          <stop offset="0" stopColor={mid} stopOpacity="0.55" />
          <stop offset="1" stopColor={mid} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`e${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(0.96 0.03 85)" />
          <stop offset="0.6" stopColor="oklch(0.86 0.06 80)" />
          <stop offset="1" stopColor="oklch(0.62 0.09 60)" />
        </linearGradient>
      </defs>

      {hot || stage === "egg" ? <circle className="tuffie-aura" cx="100" cy="120" r="96" fill={`url(#a${uid})`} /> : null}
      <ellipse className="tuffie-shadow" cx="100" cy="214" rx={stage === "egg" ? 44 : 48 * s} ry="7" fill="oklch(0 0 0 / 0.45)" />

      {stage === "egg" ? (
        <g className="tuffie-egg">
          <path d="M100 40 C138 40 160 98 160 140 C160 180 134 206 100 206 C66 206 40 180 40 140 C40 98 62 40 100 40Z" fill={`url(#e${uid})`} />
          <path d="M100 40 C138 40 160 98 160 140 C160 180 134 206 100 206" fill="none" stroke={mid} strokeOpacity="0.35" strokeWidth="3" />
          {/* gold veins: the creature's colour showing through the shell */}
          <path d="M58 150 C74 142 80 160 98 150 C116 140 124 158 142 148" fill="none" stroke={mid} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
          <circle cx="74" cy="100" r="5" fill={mid} opacity="0.7" />
          <circle cx="124" cy="84" r="3.5" fill={mid} opacity="0.7" />
          <ellipse cx="78" cy="82" rx="10" ry="18" transform="rotate(-22 78 82)" fill="white" opacity="0.5" />
          {crack > 0.25 ? <path d="M100 40 L94 62 L106 74 L98 92" fill="none" stroke={lo} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" /> : null}
          {crack > 0.55 ? <path d="M98 92 L112 102 L104 118 L116 128" fill="none" stroke={lo} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" /> : null}
          {crack > 0.8 ? <path d="M106 74 L124 70 M104 118 L88 126" fill="none" stroke={lo} strokeWidth="2.2" strokeLinecap="round" /> : null}
          {crack > 0.8 ? <circle className="tuffie-peek" cx="112" cy="102" r="3" fill="oklch(0.2 0.02 40)" /> : null}
        </g>
      ) : (
        <g transform={`translate(100 206) scale(${s}) translate(-100 -206)`}>
        <g className="tuffie-body">
          {stage !== "spark" ? (
            <g fill={mid}>
              {/* Drips of the creature's own metal: wide at the body, a thin neck, a round bead. */}
              <path d="M66 194 C70 198 72 202 72 206 C72 210 70 212 70 215 A5 5 0 1 0 80 215 C80 212 78 210 78 206 C78 202 80 198 84 194Z" />
              <path d="M118 197 C121 200 122 203 122 206 C122 208 121 209 121 211 A3.8 3.8 0 1 0 128.6 211 C128.6 209 127.6 208 127.6 206 C127.6 203 129 200 132 197Z" />
            </g>
          ) : null}
          <path d="M100 30 C100 30 156 96 156 140 C156 178 131 206 100 206 C69 206 44 178 44 140 C44 96 100 30 100 30Z" fill={`url(#b${uid})`} />
          <path d="M100 30 C100 30 156 96 156 140 C156 178 131 206 100 206" fill="none" stroke={hi} strokeOpacity="0.35" strokeWidth="2.5" />
          {/* The red channel of the TT letters, worn as a stripe once it is grown. */}
          {stage === "molten" || stage === "crowned" ? (
            <g>
              <path d="M100 86 L110 100 L100 114 L90 100Z" fill="oklch(0.55 0.2 27)" stroke="oklch(0.85 0.1 80)" strokeWidth="2" strokeLinejoin="round" />
              <path d="M100 90 L104 98 L100 100Z" fill="white" opacity="0.6" />
            </g>
          ) : null}
          <ellipse cx="74" cy="104" rx="11" ry="24" transform="rotate(-24 74 104)" fill="white" opacity="0.32" />
          <circle cx="70" cy="86" r="4" fill="white" opacity="0.7" />

          <ellipse cx="70" cy="160" rx="9" ry="5.5" fill="oklch(0.62 0.2 18)" opacity="0.35" />
          <ellipse cx="130" cy="160" rx="9" ry="5.5" fill="oklch(0.62 0.2 18)" opacity="0.35" />

          {mood === "sleep" ? (
            <g fill="none" stroke="oklch(0.16 0.02 40)" strokeWidth="3.5" strokeLinecap="round">
              <path d="M74 140 Q82 146 90 140" />
              <path d="M110 140 Q118 146 126 140" />
            </g>
          ) : (
            <g className="tuffie-eyes">
              <ellipse cx="82" cy="138" rx="12" ry="14" fill="oklch(0.98 0.01 90)" />
              <ellipse cx="118" cy="138" rx="12" ry="14" fill="oklch(0.98 0.01 90)" />
              <circle cx="84" cy="141" r="7.5" fill="oklch(0.16 0.02 40)" />
              <circle cx="120" cy="141" r="7.5" fill="oklch(0.16 0.02 40)" />
              <circle cx="87" cy="137" r="2.6" fill="white" />
              <circle cx="123" cy="137" r="2.6" fill="white" />
            </g>
          )}
          <path
            d={mood === "happy" ? "M88 162 Q100 176 112 162" : "M93 164 Q100 170 107 164"}
            fill={mood === "happy" ? "oklch(0.3 0.08 25)" : "none"}
            stroke="oklch(0.16 0.02 40)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {stage === "crowned" ? (
            <g className="tuffie-crown">
              <path d="M76 40 L84 18 L92 34 L100 8 L108 34 L116 18 L124 40 Z" fill="oklch(0.82 0.13 80)" stroke="oklch(0.5 0.12 52)" strokeWidth="2" strokeLinejoin="round" />
              <rect x="74" y="38" width="52" height="8" rx="3" fill="oklch(0.72 0.14 70)" />
              <path d="M100 14 L105 22 L100 30 L95 22Z" fill="oklch(0.55 0.2 27)" />
              <path d="M84 24 L87 28 L84 32 L81 28Z" fill="oklch(0.55 0.2 27)" />
              <path d="M116 24 L119 28 L116 32 L113 28Z" fill="oklch(0.55 0.2 27)" />
            </g>
          ) : null}
        </g>
        </g>
      )}

      {hot ? (
        <g className="tuffie-embers" fill={hi}>
          <circle cx="54" cy="120" r="2.5" style={{ ["--d" as string]: "0s" }} />
          <circle cx="150" cy="104" r="2" style={{ ["--d" as string]: "0.9s" }} />
          <circle cx="132" cy="70" r="1.6" style={{ ["--d" as string]: "1.6s" }} />
          <circle cx="66" cy="76" r="1.8" style={{ ["--d" as string]: "2.2s" }} />
        </g>
      ) : null}
    </svg>
  )
}
