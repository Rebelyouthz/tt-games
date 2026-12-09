import { apps } from "@/data/shelf"
import { AppMark } from "@/components/app-mark"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

export function generateStaticParams() {
  return apps.map((app) => ({ slug: app.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const app = apps.find((item) => item.slug === slug)
  return { title: app?.title || "Application" }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const app = apps.find((item) => item.slug === slug)
  if (!app) notFound()
  return (
    <article className="max-w-3xl">
      <Link href="/apps" className="kicker hover:text-gold">
        ← All applications
      </Link>
      <header className="mt-8 flex items-center gap-5">
        <AppMark className="w-14" />
        <h1 className="title-lg">{app.title}</h1>
      </header>
      <dl className="mt-10 grid grid-cols-[8rem_1fr] gap-y-3 border-y border-[var(--line)] py-6 text-sm">
        <dt className="kicker">Status</dt>
        <dd className="text-gold">{app.status}</dd>
        <dt className="kicker">Where</dt>
        <dd className="text-muted">{app.where}</dd>
      </dl>
      <div className="prose-measure mt-10 space-y-5 text-lg leading-relaxed">
        {app.body.map((line) => (
          <p key={line.slice(0, 24)}>{line}</p>
        ))}
      </div>
    </article>
  )
}
