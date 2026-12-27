import "@/components/apps/apps.css"
import { PlayGate } from "@/components/access"
import { ClipDemo } from "@/components/apps/clip-demo"
import { Look } from "@/components/apps/look"
import { AppMark } from "@/components/apps/mark"
import { ScaleDemo } from "@/components/apps/scale-demo"
import { FigureDemo, MakerDemo, SlopDemo } from "@/components/apps/small-demos"
import { SpriteDemo } from "@/components/apps/sprite-demo"
import { MoltenText } from "@/components/fx"
import { apps, getApp } from "@/data/apps"
import { facts, share } from "@/lib/share"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ComponentType } from "react"

const demos: Record<string, ComponentType> = {
  clipper: ClipDemo,
  spright: SpriteDemo,
  gungvagen: ScaleDemo,
  skepnad: FigureDemo,
  "ai-detector": SlopDemo,
  "the-maker": MakerDemo,
}

export const dynamicParams = false
export function generateStaticParams() {
  return apps.map((app) => ({ slug: app.slug }))
}

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getApp((await params).slug)
  return app ? share(`/apps/${app.slug}`, app.slug, app.title, `${app.line} ${app.lead}`) : {}
}

export default async function Page({ params }: Props) {
  const app = getApp((await params).slug)
  if (!app) notFound()
  const Demo = demos[app.slug]
  const next = apps[(apps.indexOf(app) + 1) % apps.length]
  return (
    <article className="app-page" style={{ ["--accent" as string]: app.accent }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={facts("SoftwareApplication", `/apps/${app.slug}`, app.slug, app.title, app.line, { operatingSystem: app.runs })} />
      <Look slug={app.slug} title={app.title} />
      <header className="wrap app-head">
        <div>
          <h1 className="title-xl">
            <MoltenText text={app.title} />
          </h1>
          <p className="lede mt-5">{app.line}</p>
          <p className="mt-5 max-w-[56ch] text-muted">{app.lead}</p>
          <p className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            {app.state === "Works" ? <PlayGate id={app.slug} /> : <span className="chip">Still being built</span>}
            <span className="text-sm text-muted">{app.runs}</span>
          </p>
        </div>
        <AppMark slug={app.slug} />
      </header>

      <section id="try" className="section border-t border-[var(--line)]" aria-labelledby="try-title">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <h2 id="try-title" className="title-md">
              Try it here
            </h2>
            <p className="max-w-[52ch] text-muted">{app.demo}</p>
          </div>
          <Demo />
        </div>
      </section>

      <section className="section border-t border-[var(--line)]" aria-labelledby="how-title">
        <div className="wrap app-how">
          <div>
            <h2 id="how-title" className="title-md">
              How it goes
            </h2>
            <ol className="app-steps">
              {app.steps.map(([name, text]) => (
                <li key={name}>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <dl className="app-facts">
              {app.facts.map(([what, value]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-10 text-xl">Good to know</h3>
            <ul className="app-missing">
              {app.missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            <Link href={`/inbox?about=${app.slug}#write`} className="mt-6 inline-block underline underline-offset-4">
              Tell the studio what it needs
            </Link>
          </div>
        </div>
      </section>

      <Link href={`/apps/${next.slug}`} className="app-next" style={{ ["--accent" as string]: next.accent }}>
        <AppMark slug={next.slug} />
        <span>
          <span className="text-muted">Next on the bench</span>
          <span className="title-lg block">{next.title}</span>
          <span className="mt-2 block text-muted">{next.line}</span>
        </span>
      </Link>
    </article>
  )
}
