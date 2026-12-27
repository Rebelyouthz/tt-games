import { asset } from "@/lib/asset"
import type { Metadata } from "next"

/** What a page says about itself in a search result and in a chat window. Cards: scripts/cards.mjs. */
export function share(path: string, card: string, title: string, description: string): Metadata {
  const image = { url: asset(`/media/cards/${card}.jpg`), width: 1200, height: 630, alt: `${title}, TT Games` }
  return {
    title,
    description,
    alternates: { canonical: asset(path === "/" ? "/" : `${path}/`) },
    openGraph: { title, description, url: asset(`${path === "/" ? "" : path}/`), siteName: "TT Games", type: "website", locale: "en_GB", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  }
}

const root = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}`
const studio = { "@type": "Organization", name: "TimmieTooth Games", alternateName: "TT Games", url: root + asset("/"), logo: root + asset("/brand/icon-512.png"), sameAs: ["https://www.youtube.com/@Timmie_Tooth"] }

/** The same facts, spelled out for search engines. Goes in a <script type="application/ld+json">. */
export function facts(type: "WebSite" | "VideoGame" | "SoftwareApplication", path: string, card: string, name: string, description: string, more: Record<string, unknown> = {}) {
  const data = { "@context": "https://schema.org", "@type": type, name, description, url: root + asset(path === "/" ? "/" : `${path}/`), image: root + asset(`/media/cards/${card}.jpg`), [type === "WebSite" ? "publisher" : "author"]: studio, ...more }
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") }
}
