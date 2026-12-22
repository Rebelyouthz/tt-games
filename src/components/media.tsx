"use client"

import { asset } from "@/lib/asset"
import { watched } from "@/lib/fan"
import { useMotionPaused } from "@/lib/motion"
import { cn } from "@/lib/cn"
import { useEffect, useRef, useState } from "react"

// AV1 (10-bit) first, H.264 fallback. Browsers without a hardware AV1 decoder
// answer "" to canPlayType for the av01 string and fall through to H.264.
export function VideoSources({ base }: { base: string }) {
  return (
    <>
      <source src={asset(`${base}.av1.mp4`)} type='video/mp4; codecs="av01.0.08M.10"' />
      <source src={asset(`${base}.mp4`)} type='video/mp4; codecs="avc1.640029"' />
    </>
  )
}

/**
 * Muted, seamless loop. Sources are attached only when the frame nears the
 * viewport, it plays only while visible, and it stays on its poster when
 * motion is paused (header switch or prefers-reduced-motion).
 */
export function LoopVideo({
  base,
  poster,
  eager = false,
  className,
  label,
  fit = "cover",
}: {
  base: string
  poster?: string
  eager?: boolean
  className?: string
  label?: string
  fit?: "cover" | "contain"
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const paused = useMotionPaused()
  const [near, setNear] = useState(eager)
  const [visible, setVisible] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const nearObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" })
    const visObs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 })
    nearObs.observe(el)
    visObs.observe(el)
    return () => {
      nearObs.disconnect()
      visObs.disconnect()
    }
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el || !near) return
    if (visible && !paused && document.visibilityState === "visible") {
      el.play().catch(() => {})
    } else {
      el.pause()
    }
  }, [near, visible, paused])

  useEffect(() => {
    const onVis = () => {
      const el = ref.current
      if (!el) return
      if (document.visibilityState !== "visible") el.pause()
      else if (visible && !paused && near) el.play().catch(() => {})
    }
    document.addEventListener("visibilitychange", onVis)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [visible, paused, near])

  const still = poster ?? `${base}.webp`
  return (
    <div className={cn("absolute inset-0", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- poster must paint before the video decodes */}
      <img
        src={asset(still)}
        alt=""
        aria-hidden
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        className={cn("absolute inset-0 h-full w-full", fit === "cover" ? "object-cover" : "object-contain")}
      />
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload={near ? "auto" : "none"}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        onPlaying={() => setPlaying(true)}
        className={cn(
          "absolute inset-0 h-full w-full transition-opacity duration-700",
          fit === "cover" ? "object-cover" : "object-contain",
          playing ? "opacity-100" : "opacity-0",
        )}
      >
        {near ? <VideoSources base={base} /> : null}
      </video>
    </div>
  )
}

/** Click-to-play film with a poster, for the reel and the motion comic. */
export function Film({
  base,
  poster,
  title,
  meta,
  className,
}: {
  base: string
  poster?: string
  title: string
  meta?: string
  className?: string
}) {
  const [on, setOn] = useState(false)
  return (
    <div className={cn("frame group aspect-video w-full", className)}>
      {on ? (
        <video className="absolute inset-0 h-full w-full bg-black" controls autoPlay playsInline poster={asset(poster ?? `${base}.webp`)} aria-label={title}>
          <VideoSources base={base} />
        </video>
      ) : (
        <button
          type="button"
          data-cursor="Play"
          onClick={() => {
            setOn(true)
            watched(base, title)
          }}
          className="absolute inset-0 block h-full w-full cursor-pointer text-left" aria-label={`Play ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(poster ?? `${base}.webp`)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.03]" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-14 place-items-center rounded-full border border-[var(--line-strong)] bg-black/40 backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:border-gold group-hover:bg-gold sm:size-20 md:size-28">
              <svg viewBox="0 0 24 24" className="ml-1 size-5 fill-paper transition-colors group-hover:fill-[var(--bg-sunk)] sm:size-7 md:size-9" aria-hidden>
                <path d="M7 4.5v15l12-7.5z" />
              </svg>
            </span>
          </span>
          <span className="absolute inset-x-0 bottom-0 z-[2] flex flex-wrap items-end justify-between gap-x-3 gap-y-1 p-3.5 sm:p-5 md:p-8">
            <span className="display text-base sm:text-2xl md:text-4xl">{title}</span>
            {meta ? <span className="kicker hidden text-muted sm:inline">{meta}</span> : null}
          </span>
        </button>
      )}
    </div>
  )
}

/** YouTube facade: a local thumbnail until pressed, then the privacy-enhanced embed. */
export function YouTube({ id, title, date }: { id: string; title: string; date: string }) {
  const [on, setOn] = useState(false)
  return (
    <figure className="group">
      <div className="frame aspect-video">
        {on ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            data-cursor="Play"
            className="absolute inset-0 cursor-pointer"
            onClick={() => {
              setOn(true)
              watched(`yt:${id}`, title)
            }} aria-label={`Play on YouTube: ${title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(`/media/waterdrop/yt/${id}.webp`)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-11 w-16 place-items-center rounded-xl bg-[oklch(0.55_0.22_27)] shadow-lg transition-transform duration-300 group-hover:scale-110">
                <svg viewBox="0 0 24 24" className="ml-0.5 size-5 fill-white" aria-hidden>
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 space-y-1">
        <time dateTime={date} className="kicker block text-[0.7rem]">{date}</time>
        <span className="block text-sm leading-snug text-muted">{title}</span>
      </figcaption>
    </figure>
  )
}
