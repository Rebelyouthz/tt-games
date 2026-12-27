"use client"

import { cn } from "@/lib/cn"
import type { Slot } from "@/data/tuffie"
import type { Mood, Stage, TuffieColor } from "@/lib/fan"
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
  wear,
  soot = 0,
  className,
  title,
}: {
  stage: Stage
  color?: TuffieColor
  mood?: Mood
  /** Egg only: how close it is to hatching, 0–1. More cracks as it warms. */
  crack?: number
  /** What it has on, one thing per slot (src/data/tuffie.ts). */
  wear?: Partial<Record<Slot, string>>
  /** How much soot is on it, 0–1. */
  soot?: number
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

          {soot > 0.25 ? (
            <g fill="oklch(0.17 0.012 50)" opacity={Math.min(0.72, soot)}>
              <path d="M62 128 q10 -9 17 -1 q-3 10 -13 8 q-8 0 -4 -7Z" />
              <path d="M126 104 q12 -6 14 5 q-6 8 -14 3 q-5 -4 0 -8Z" />
              {soot > 0.5 ? <path d="M108 184 q14 -8 22 1 q-6 10 -18 7 q-9 -2 -4 -8Z" /> : null}
              {soot > 0.7 ? <path d="M88 78 q9 -6 13 3 q-5 8 -12 4 q-5 -3 -1 -7Z M58 170 q8 -5 11 2 q-4 7 -10 4Z" /> : null}
            </g>
          ) : null}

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
              {mood === "sad" ? <path d="M68 128 Q82 118 96 131 L96 120 L66 120Z M132 128 Q118 118 104 131 L104 120 L134 120Z" fill={mid} /> : null}
            </g>
          )}
          <path
            d={mood === "happy" ? "M88 162 Q100 176 112 162" : mood === "sad" ? "M92 169 Q100 161 108 169" : "M93 164 Q100 170 107 164"}
            fill={mood === "happy" ? "oklch(0.3 0.08 25)" : "none"}
            stroke="oklch(0.16 0.02 40)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {wear?.neck ? <Worn id={wear.neck} /> : null}
          {wear?.face ? <Worn id={wear.face} /> : null}
          {wear?.head ? <Worn id={wear.head} /> : null}
          {stage === "crowned" && !wear?.head ? (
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

const INK = "oklch(0.18 0.02 40)"
const GOLD = "oklch(0.82 0.13 80)"
const BRASS = "oklch(0.56 0.11 62)"
const RED = "oklch(0.55 0.2 27)"

/** The clothes, drawn on the grown body: the tip is at 100,30, the eyes at y 138, the chin at 180. */
export function Worn({ id }: { id: string }) {
  switch (id) {
    case "horns":
      return (
        <g fill="oklch(0.9 0.05 85)" stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
          <path d="M72 84 C44 82 32 58 40 30 C48 52 60 60 84 66Z" />
          <path d="M128 84 C156 82 168 58 160 30 C152 52 140 60 116 66Z" />
          <path d="M66 74 q8 -5 16 -11 M134 74 q-8 -5 -16 -11" fill="none" stroke={BRASS} strokeWidth="4" />
        </g>
      )
    case "goggles":
      return (
        <g strokeLinejoin="round">
          <path d="M47 132 Q100 112 153 132" fill="none" stroke={INK} strokeWidth="9" />
          {[81, 119].map((x) => (
            <g key={x}>
              <circle cx={x} cy="138" r="19" fill="oklch(0.86 0.14 160 / 0.32)" stroke={BRASS} strokeWidth="6" />
              <path d={`M${x - 10} 132 q4 -7 11 -7`} fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
            </g>
          ))}
        </g>
      )
    case "mask":
      return (
        <g>
          <path d="M100 110 L112 114 L124 108 L138 112 L150 128 L146 146 L150 162 L134 160 L120 168 L104 162 L107 148 L101 136 L106 122Z" fill="oklch(0.92 0.035 85)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M112 122 h26 M112 154 h20" stroke="oklch(0.55 0.04 60)" strokeWidth="1.8" />
          <ellipse cx="121" cy="139" rx="8" ry="7" fill={INK} />
          <circle cx="123" cy="137" r="2.2" fill="white" />
        </g>
      )
    case "shades":
      return (
        <g fill={INK}>
          <path d="M62 128 H98 V138 Q97 152 80 152 Q63 152 62 128Z M102 128 H138 Q137 152 120 152 Q103 152 102 138Z" />
          <path d="M48 128 H152" stroke={INK} strokeWidth="5" />
          <path d="M68 133 L80 146 M108 133 L120 146" stroke="oklch(0.75 0.12 228 / 0.7)" strokeWidth="4" />
        </g>
      )
    case "drophat":
      return (
        <g strokeLinejoin="round">
          <path d="M60 98 C58 50 76 32 100 32 C124 32 142 50 140 98 Q100 84 60 98Z" fill="oklch(0.9 0.02 230)" stroke={INK} strokeWidth="2.5" />
          <path d="M70 92 C70 68 82 58 100 58 C118 58 130 68 130 92 Q100 81 70 92Z" fill="oklch(0.62 0.12 232)" />
          <path d="M80 76 Q86 66 98 64" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <path d="M100 32 V14" stroke={INK} strokeWidth="3" />
          <circle cx="100" cy="12" r="5" fill={RED} />
        </g>
      )
    case "rook":
      return (
        <path d="M70 72 L74 44 L66 38 V16 H78 V25 H90 V16 H110 V25 H122 V16 H134 V38 L126 44 L130 72 Q100 60 70 72Z" fill="oklch(0.26 0.02 60)" stroke={GOLD} strokeWidth="2.5" strokeLinejoin="round" />
      )
    case "tophat":
      return (
        <g>
          <path d="M72 62 L68 2 Q100 -8 132 2 L128 62Z" fill={INK} stroke="oklch(0.4 0.03 60)" strokeWidth="1.5" />
          <path d="M71 48 L72 62 H128 L129 48 Q100 56 71 48Z" fill={RED} />
          <ellipse cx="100" cy="64" rx="48" ry="9" fill={INK} stroke="oklch(0.4 0.03 60)" strokeWidth="1.5" />
        </g>
      )
    case "halo":
      return (
        <g>
          <ellipse cx="100" cy="16" rx="42" ry="10" fill="none" stroke={GOLD} strokeWidth="4" />
          {[58, 75, 100, 125, 142].map((x, i) => (
            <path key={x} d={`M${x} ${[8, 15, 18, 15, 8][i]} l5 8 l-5 8 l-5 -8Z`} fill={RED} stroke={GOLD} strokeWidth="1.5" />
          ))}
        </g>
      )
    case "tie":
      return (
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <path d="M52 172 Q100 200 148 172 L149 180 Q100 209 51 180Z" fill="oklch(0.95 0.01 90)" />
          <path d="M94 184 H106 L108 193 L112 216 L100 226 L88 216 L92 193Z" fill={RED} />
        </g>
      )
    case "scarf":
      return (
        <g fill={RED} stroke="oklch(0.34 0.13 26)" strokeWidth="2" strokeLinejoin="round">
          <path d="M126 184 L146 216 L134 214 L130 222 L116 190Z" />
          <path d="M46 164 Q100 196 154 164 L153 178 Q100 212 48 180Z" />
        </g>
      )
    case "medal":
      return (
        <g>
          <path d="M62 178 L100 198 L138 178" fill="none" stroke={RED} strokeWidth="7" strokeLinejoin="round" />
          <circle cx="100" cy="204" r="13" fill={GOLD} stroke={BRASS} strokeWidth="3" />
          <text x="100" y="209.5" textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>
            7
          </text>
        </g>
      )
    default:
      return null
  }
}
