import { share } from "@/lib/share"
import Link from "next/link"

export const metadata = share("/privacy", "home", "Privacy", "What this site keeps, where it keeps it, and how to make it go away.")

const parts: { title: string; lines: string[] }[] = [
  {
    title: "Just looking",
    lines: [
      "No ads, no tracking cookies, no analytics company. Fonts, pictures and films come from the same place as the page.",
      "The site is hosted on GitHub Pages. Like any host, GitHub sees the address of the computer that asks for a page, and handles that by its own privacy statement.",
      "YouTube is only contacted when you press play on a YouTube video.",
    ],
  },
  {
    title: "With a Tuffie",
    lines: [
      "Your Tuffie, wishlist, likes, sound and motion choices are kept in your own browser. The studio cannot see them.",
      "Notes, letters and requests you write before sign-in is open also stay in your browser, and have not been sent.",
    ],
  },
  {
    title: "When you sign in",
    lines: [
      "Sign-in is not open yet. When it is, the studio's database (Supabase) keeps your e-mail address, your Tuffie, your notes on the wall, your letters and what you asked to play.",
      "Everybody can read the wall. Your letters are read by you and the studio, and nobody else. Your e-mail address is never shown to other visitors.",
      "Visits are counted as a number for the day. Nothing that could tell you apart from somebody else is made or sent.",
    ],
  },
  {
    title: "The apps",
    lines: [
      "Gungvågen and Skepnad run on your own phone or computer. The motion, the picture and the sound stay there.",
    ],
  },
]

export default function Page() {
  return (
    <div className="wrap max-w-[60rem] pt-[calc(var(--header-h)+2.5rem)] pb-24">
      <h1 className="title-lg">
        Kept, and <span className="italic-serif text-gold">not kept</span>
      </h1>
      {parts.map((p) => (
        <section key={p.title} className="mt-10 grid gap-x-10 gap-y-3 border-t border-[var(--line)] pt-6 md:grid-cols-[14rem_1fr]">
          <h2 className="display text-2xl">{p.title}</h2>
          <div className="grid max-w-[62ch] gap-3 text-muted">
            {p.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
        </section>
      ))}
      <section className="mt-10 grid gap-x-10 gap-y-3 border-t border-[var(--line)] pt-6 md:grid-cols-[14rem_1fr]">
        <h2 className="display text-2xl">Make it go away</h2>
        <div className="grid max-w-[62ch] gap-3 text-muted">
          <p>
            Open <Link href="/tuffie" className="text-paper underline underline-offset-4">your Tuffie</Link>, then Your account. You can clear this browser there, and once you have signed in you can delete the account and everything on it.
          </p>
          <p>
            Questions go to the studio as <Link href="/inbox?about=hello#write" className="text-paper underline underline-offset-4">a letter</Link>.
          </p>
          <p>27 December 2026</p>
        </div>
      </section>
    </div>
  )
}
