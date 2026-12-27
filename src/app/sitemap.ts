import { apps } from "@/data/apps"
import { games } from "@/data/games"
import type { MetadataRoute } from "next"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const root = `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}`
  return ["", "/games", ...games.map((g) => g.href), "/apps", ...apps.map((a) => `/apps/${a.slug}`), "/reel", "/roadmap", "/studio", "/wall", "/tuffie", "/press", "/teaser", "/privacy"].map((p) => ({ url: `${root}${p}/` }))
}
