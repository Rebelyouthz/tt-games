import { shelf } from "@/data/shelf"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

export const metadata: Metadata = { title: "Teaser", description: "Every TT Games title on one shelf, with the folders and repositories behind it." }

const art: Record<string, string> = {
  unremembered: "/media/unremembered-title.jpg",
  hnt: "/media/hnt-street.jpg",
  waterdrop: "/media/waterdrop-forms.jpg",
  remnant: "/media/remnant-title.jpg",
  overlev: "/media/loops/overlev.webp",
}

export default function Page() {
  return (
    <div>
      <header className="max-w-3xl">
        <p className="kicker">The shelf</p>
        <h1 className="title-lg mt-4">
          Every title, <span className="italic-serif text-gold">one card each</span>
        </h1>
        <p className="lede mt-6 text-muted">Extra folders and repositories sit under their title as passes. A title without a picture keeps an empty frame until it has one.</p>
      </header>
      <ul className="mt-14 grid gap-x-6 gap-y-14 md:grid-cols-2">
        {shelf.map((title, i) => {
          const still = art[title.id]
          const body = (
            <>
              <div className="frame relative aspect-video overflow-hidden bg-[var(--bg-sunk)]">
                {still ? (
                  <Image src={still} alt="" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]" />
                ) : (
                  <span className="absolute inset-0 grid place-items-center font-[family-name:var(--font-fraunces)] text-5xl text-[var(--dim)] italic">No still yet</span>
                )}
              </div>
              <div className="mt-5 flex items-baseline gap-4">
                <span className="mono text-sm text-gold">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="title-sm">{title.title}</h2>
              </div>
              <p className="mt-3 text-muted">{title.blurb}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {title.passes.map((pass) => (
                  <li key={pass} className="chip whitespace-normal">
                    {pass}
                  </li>
                ))}
              </ul>
            </>
          )
          return (
            <li key={title.id} className="reveal-up">
              {title.href ? (
                <Link href={title.href} className="group block">
                  {body}
                </Link>
              ) : (
                <div className="group">{body}</div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="mt-16 text-sm text-[var(--dim)]">Yatzy, Skepnad and ElectroKarma are not on this shelf.</p>
    </div>
  )
}
