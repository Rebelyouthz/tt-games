// Waterdrop Survivor archive stills: the February 2026 phone alpha, the mascot
// poster and local copies of the YouTube thumbnails (so the page makes no
// third-party request until someone presses play).
// Usage: node scripts/media-waterdrop.mjs <early-site-repo> <youtube-thumb-dir>
import sharp from "sharp"
import { mkdir, readdir } from "node:fs/promises"
import path from "node:path"

const early = process.argv[2] || "/home/user/timmiee/WaterDropSurvivor-Webbsite"
const thumbs = process.argv[3]
const out = path.join(process.cwd(), "public", "media", "waterdrop")
await mkdir(path.join(out, "phone"), { recursive: true })
await mkdir(path.join(out, "yt"), { recursive: true })

// The poster sits on black inside a phone screenshot (rows 404–2151).
const poster = sharp(path.join(early, "IMG_1122.png")).extract({ left: 0, top: 404, width: 1179, height: 1748 })
await poster.clone().resize({ width: 960 }).avif({ quality: 58, effort: 7 }).toFile(path.join(out, "poster.avif"))
await poster.clone().resize({ width: 960 }).webp({ quality: 80, effort: 6 }).toFile(path.join(out, "poster.webp"))

// Phone screenshots, half size (590×1279), skipping the poster/video duplicates.
const skip = new Set(["IMG_1122.png", "IMG_1124.png", "IMG_1125.png"])
const shots = (await readdir(early)).filter((f) => /^IMG_\d+\.png$/.test(f) && !skip.has(f)).sort()
for (const f of shots) {
  await sharp(path.join(early, f)).resize({ width: 590 }).webp({ quality: 78, effort: 6 }).toFile(path.join(out, "phone", f.replace(".png", ".webp").toLowerCase()))
}

if (thumbs) {
  for (const f of (await readdir(thumbs)).filter((f) => f.endsWith("-maxresdefault.jpg"))) {
    const id = f.replace("-maxresdefault.jpg", "")
    await sharp(path.join(thumbs, f)).resize({ width: 640 }).webp({ quality: 76, effort: 6 }).toFile(path.join(out, "yt", `${id}.webp`))
  }
}
console.log(`waterdrop: poster, ${shots.length} phone shots${thumbs ? ", thumbnails" : ""}`)
