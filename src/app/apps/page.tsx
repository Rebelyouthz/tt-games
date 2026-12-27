import "@/components/apps/apps.css"
import { PlayGate } from "@/components/access"
import { AppMark } from "@/components/apps/mark"
import { MoltenText } from "@/components/fx"
import { apps } from "@/data/apps"
import { share } from "@/lib/share"
import Link from "next/link"

export const metadata = share("/apps", "apps", "The apps", "Tools TT Games built for itself: clips, sprites, a phone that weighs a gram, a live disguise, and more. Free with an account.")

export default function Page() {
  return (
    <div className="pt-[calc(var(--header-h)+2.5rem)] pb-20">
      <header className="wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
        <h1 className="title-lg">
          <MoltenText text="Built on the" />{" "}
          <span className="italic-serif text-gold">
            <MoltenText text="side" />
          </span>
        </h1>
        <p className="lede max-w-[44ch] text-muted">Six tools that were missing, so they got made. Every one can be tried on its page. Gungvågen and Skepnad open right now with an account.</p>
      </header>
      <ul className="apps">
        {apps.map((a) => (
          <li key={a.slug} className="app" style={{ ["--accent" as string]: a.accent }}>
            <Link href={`/apps/${a.slug}`} className="app-art" tabIndex={-1} aria-hidden>
              <AppMark slug={a.slug} />
            </Link>
            <div className="app-text">
              <h2 className="title-md">
                <Link href={`/apps/${a.slug}`}>{a.title}</Link>
              </h2>
              <p className="lede mt-3">{a.line}</p>
              <p className="mt-3 text-sm text-muted">
                {a.runs}
                {a.state === "Works" ? "" : ". Still being built"}
              </p>
              <p className="mt-6 flex flex-wrap gap-3">
                <Link href={`/apps/${a.slug}#try`} className="btn btn-solid">
                  Try it here
                </Link>
                {a.state === "Works" ? <PlayGate id={a.slug} className="btn" /> : null}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
