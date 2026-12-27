// Encodes the mod benches' renders as transparent AVIF.
// Usage: node scripts/bench.mjs <folder of PNGs>; names end up as <weapon>-0-1-0-0.avif, and a
// file named <weapon>-<bitmask>.png is spelled out as four places.
import sharp from "sharp"
import { readdir, mkdir } from "node:fs/promises"

const from = process.argv[2]
await mkdir("public/media/bench", { recursive: true })
const files = (await readdir(from)).filter((f) => f.endsWith(".png"))
sharp.concurrency(2)
for (const f of files) {
  const mask = f.match(/^([a-z]+)-(\d+)\.png$/)
  const name = mask ? `${mask[1]}-${[0, 1, 2, 3].map((k) => (mask[2] >> k) & 1).join("-")}` : f.slice(0, -4)
  await sharp(`${from}/${f}`).avif({ quality: 58, effort: 3 }).toFile(`public/media/bench/${name}.avif`)
}
console.log(files.length)
