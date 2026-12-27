"use client"

import { lookedAt } from "@/lib/fan"
import { useEffect } from "react"

/** Tells the Tuffie you stayed long enough to have looked. */
export function Look({ slug, title }: { slug: string; title: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => lookedAt(slug, title), 4000)
    return () => window.clearTimeout(t)
  }, [slug, title])
  return null
}
