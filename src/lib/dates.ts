/** "9 Dec 2026", or "In progress" when there is no date yet. */
export function prettyDate(iso: string | null | undefined) {
  if (!iso) return "In progress"
  const d = new Date(`${iso}T12:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
}

/** Seconds as m:ss. */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

/** "just now", "3 h ago", then the date. */
export function ago(iso: string) {
  const min = (Date.now() - new Date(iso).getTime()) / 6e4
  if (min < 2) return "just now"
  if (min < 60) return `${Math.floor(min)} min ago`
  if (min < 24 * 60) return `${Math.floor(min / 60)} h ago`
  return prettyDate(iso.slice(0, 10))
}
