import { MoltenText } from "@/components/fx"
import Link from "next/link"

export default function NotFound() {
  return (
    <div className="grid min-h-[60svh] place-content-center text-center">
      <p className="kicker">404</p>
      <h1 className="title-xl mt-6">
        <MoltenText text="That door" />
        <br />
        <span className="italic-serif text-gold">
          <MoltenText text="is not cut" />
        </span>
      </h1>
      <p className="lede mx-auto mt-8 max-w-md text-muted">The page is missing. The studio is not.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link className="btn btn-solid" href="/">
          Back home <span className="arrow" aria-hidden>→</span>
        </Link>
        <Link className="btn" href="/games">
          The games
        </Link>
      </div>
    </div>
  )
}
