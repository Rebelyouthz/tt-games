"use client"

import { connected, providers, sendLink, signInWith, useStudio, type Provider } from "@/lib/studio"
import { useState } from "react"

const marks: Record<Provider, { name: string; art: React.ReactNode }> = {
  google: {
    name: "Google",
    art: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h6a5 5 0 0 1-2.200 3.300v2.800h3.600c2.100-2 3.200-4.800 3.200-8.200Z" />
        <path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.500-2.800c-1 .7-2.300 1-3.800 1-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.900l3.600-2.900Z" />
        <path fill="#EA4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.200-3.100A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400Z" />
      </svg>
    ),
  },
  apple: {
    name: "Apple",
    art: (
      <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden>
        <path d="M16.400 12.700c0-2.300 1.900-3.400 2-3.500a4.300 4.300 0 0 0-3.400-1.800c-1.400-.1-2.800.9-3.500.9-.7 0-1.900-.9-3-.8a4.500 4.500 0 0 0-3.800 2.300c-1.600 2.800-.4 7 1.200 9.200.8 1.100 1.700 2.400 2.900 2.300 1.200 0 1.600-.7 3-.7s1.800.7 3 .7 2-1.100 2.800-2.200c.9-1.300 1.200-2.500 1.300-2.600-.1 0-2.500-1-2.500-3.800ZM14.200 5.900c.6-.8 1.100-1.900.9-2.900-.9 0-2 .6-2.700 1.400-.6.700-1.100 1.800-1 2.800 1.100.1 2.100-.500 2.800-1.300Z" />
      </svg>
    ),
  },
}

/** Google, Apple or a link by e-mail. Says so plainly while the studio server is not open. */
export function SignIn({ lead }: { lead: string }) {
  const { email, ready } = useStudio()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState("")

  if (email) return <p className="text-sm text-muted">Signed in as {email}.</p>
  if (!connected)
    return (
      <div>
        <p className="text-muted">Sign-in with Google and Apple is not open yet. Until then your Tuffie lives in this browser.</p>
      </div>
    )
  const run = async (work: () => Promise<string | null>) => {
    setBusy(true)
    setError("")
    const problem = await work().catch(() => "The studio could not be reached. Try again in a moment.")
    setBusy(false)
    if (problem) setError(problem)
    return !problem
  }
  return (
    <div className="grid justify-items-start gap-4" aria-busy={busy || !ready}>
      <p className="text-muted">{lead}</p>
      <div className="flex flex-wrap gap-3">
        {providers.map((p) =>
          marks[p] ? (
            <button key={p} type="button" className="btn btn-id" disabled={busy} onClick={() => run(() => signInWith(p))}>
              {marks[p].art} Continue with {marks[p].name}
            </button>
          ) : null,
        )}
      </div>
      {sent ? (
        <p className="text-sm text-muted" role="status">
          A sign-in link is on its way to {sent}. Open it in this browser.
        </p>
      ) : (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted hover:text-paper">Or get a link by e-mail</summary>
          <form
            className="mt-3 flex flex-wrap gap-3"
            onSubmit={async (e) => {
              e.preventDefault()
              const to = String(new FormData(e.currentTarget).get("email"))
              if (await run(() => sendLink(to))) setSent(to)
            }}
          >
            <input className="field max-w-72" type="email" name="email" autoComplete="email" required aria-label="E-mail" placeholder="you@example.com" />
            <button className="btn" disabled={busy}>
              Send
            </button>
          </form>
        </details>
      )}
      {error ? (
        <p role="alert" className="text-sm text-[var(--stop)]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
