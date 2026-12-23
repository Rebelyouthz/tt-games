import { eras } from "@/data/waterdrop"
import { basePath } from "@/lib/asset"
import { permanentRedirect } from "next/navigation"

// Every Waterdrop edition now lives on one page; old edition URLs jump to their chapter.
const anchor: Record<string, string> = Object.fromEntries(eras.filter((e) => e.edition).map((e) => [e.edition!, e.anchor]))
anchor.space = "pixi"

export function generateStaticParams() {
  return Object.keys(anchor).map((slug) => ({ slug }))
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const hash = anchor[slug] ? `#${anchor[slug]}` : ""
  // A static host cannot answer with a redirect, so the exported page refreshes itself.
  if (process.env.PAGES === "1") return <meta httpEquiv="refresh" content={`0; url=${basePath}/games/waterdrop/${hash}`} />
  permanentRedirect(`/games/waterdrop${hash}`)
}
