// Builds the site's still images from game sources.
// Usage: node scripts/media-images.mjs <unremembered-repo-path>
// Masters are JPEG (q86, max 1920 wide) so next/image can serve AVIF/WebP sizes from them.
import sharp from "sharp"
import { mkdir } from "node:fs/promises"
import path from "node:path"

const unr = process.argv[2] || "/home/user/unremembered"
const out = path.join(process.cwd(), "public", "media")
await mkdir(path.join(out, "comic"), { recursive: true })
await mkdir(path.join(process.cwd(), "public", "brand"), { recursive: true })

const jpg = (input, file, width = 1920, extract) => {
  let img = sharp(input)
  if (extract) img = img.extract(extract)
  return img.resize({ width, withoutEnlargement: true }).jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(file)
}

// Brand mark from the Unremembered ident addon, transparent.
const logo = path.join(unr, "addons/tt_games_ident/assets/tt_games_logo.png")
const trimmed = await sharp(logo).trim().png().toBuffer()
await sharp(trimmed).resize({ width: 1400 }).webp({ quality: 90, alphaQuality: 100 }).toFile("public/brand/tt-logo.webp")
await sharp(trimmed).resize({ width: 1400 }).avif({ quality: 70 }).toFile("public/brand/tt-logo.avif")
await sharp(trimmed).resize({ width: 320 }).webp({ quality: 90 }).toFile("public/brand/tt-logo-small.webp")

// "Once Upon a Crate": three 2x2 pages, 8px gutters at x≈764-771, y≈508-515.
const cells = [
  { left: 6, top: 6, width: 752, height: 496 },
  { left: 778, top: 6, width: 752, height: 496 },
  { left: 6, top: 522, width: 752, height: 496 },
  { left: 778, top: 522, width: 752, height: 496 },
]
let n = 1
for (const page of [1, 2, 3]) {
  const src = path.join(unr, `assets/comic/opening_v2/page_${page}.png`)
  for (const cell of cells) {
    const id = String(n++).padStart(2, "0")
    await jpg(src, path.join(out, "comic", `crate-${id}.jpg`), 1504, cell)
  }
}

// Single panels and portraits.
const singles = ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "portrait_ash", "portrait_wanted", "flash_crate", "flash_lantern", "flash_stamp"]
for (const name of singles) await jpg(path.join(unr, `assets/comic/${name}.png`), path.join(out, "comic", `${name.replace("_", "-")}.jpg`), 1152)
for (const b of [1, 2, 3, 4, 5, 6]) await jpg(path.join(unr, `assets/comic/bindings/binding_${b}.png`), path.join(out, "comic", `binding-${b}.jpg`), 1152)
await jpg(path.join(unr, "docs/art/ash-blender-reference-20261103/ash-turnaround-v1.png"), path.join(out, "unremembered-ash-turnaround.jpg"), 1536)

// Existing captures: JPEG masters next to the PNGs.
for (const name of ["unremembered-title", "unremembered-combat", "hnt-hideout", "hnt-street", "remnant-title", "remnant-fight", "remnant-camp", "waterdrop-forms"]) {
  await jpg(path.join(out, `${name}.png`), path.join(out, `${name}.jpg`), 1920)
}
console.log("images done")
