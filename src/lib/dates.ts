/** "9 Dec 2026", or "In progress" when there is no date yet. */
export function prettyDate(iso: string | null | undefined) {
  if (!iso) return "In progress"
  const d = new Date(`${iso}T12:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
}
