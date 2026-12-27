// Generates the drip masks used across the site (menu curtain, buttons, page pour).
// The shapes echo the molten drips of the TT Games mark. Run: node scripts/drips.mjs
const f = (n) => +n.toFixed(2)

/**
 * One drip hanging from a band at y=b: a wide filleted root (half-width w0) that
 * tapers to a neck (half-width hw) and swells into a round bulb (radius r) at y=by.
 * Every joint is tangent-continuous, so it reads as liquid rather than pipe.
 */
function drip(b, cx, w0, hw, by, r) {
  const top = b + 4
  const p2 = by - 1.05 * r
  const mid = top + (p2 - top) * 0.45
  return [
    `M${f(cx - w0 - 5)} ${b}`,
    `C${f(cx - w0 - 1.5)} ${b} ${f(cx - w0)} ${b + 1.5} ${f(cx - w0)} ${top}`,
    `C${f(cx - w0)} ${f(mid)} ${f(cx - hw)} ${f(by - 1.9 * r)} ${f(cx - hw)} ${f(p2)}`,
    `C${f(cx - hw)} ${f(by - 0.55 * r)} ${f(cx - r)} ${f(by - 0.75 * r)} ${f(cx - r)} ${f(by)}`,
    `A${r} ${r} 0 0 0 ${f(cx + r)} ${f(by)}`,
    `C${f(cx + r)} ${f(by - 0.75 * r)} ${f(cx + hw)} ${f(by - 0.55 * r)} ${f(cx + hw)} ${f(p2)}`,
    `C${f(cx + hw)} ${f(by - 1.9 * r)} ${f(cx + w0)} ${f(mid)} ${f(cx + w0)} ${top}`,
    `C${f(cx + w0)} ${b + 1.5} ${f(cx + w0 + 1.5)} ${b} ${f(cx + w0 + 5)} ${b}Z`,
  ].join("")
}

function tile(w, h, b, drips, drops = []) {
  const d = [`M0 0H${w}V${b + 0.6}H0Z`, ...drips.map((x) => drip(b, ...x))].join("")
  const circles = drops.map(([cx, cy, r]) => `<circle cx='${cx}' cy='${cy}' r='${r}'/>`).join("")
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'><path d='${d}'/>${circles}</svg>`
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/#/g, "%23")}")`
}

// Large: the menu curtain and the page pour (120 x 60, drawn at 14rem x 7rem).
const lg = tile(120, 60, 10, [
  [18, 6, 3.2, 34, 6.5],
  [52, 4, 2.2, 21, 4.2],
  [88, 7.5, 4, 46, 8.5],
  [110, 3.2, 1.8, 17.5, 3.2],
], [[52, 32, 2.1], [18, 49, 2.3]])

// Small: buttons (120 x 28, drawn at 6rem x 1.4rem so 1 unit = 0.05rem both ways).
const sm = tile(120, 28, 5, [
  [18, 4.5, 2.4, 15, 4],
  [52, 3, 1.6, 12, 2.8],
  [88, 5, 2.8, 19.5, 5],
  [110, 2.6, 1.4, 11.2, 2],
])

console.log(`    --drip-lg: ${lg};\n    --drip-sm: ${sm};`)
