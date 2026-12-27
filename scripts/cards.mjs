// The picture that shows when a page is shared, and the icons. Needs a running copy of the site for its fonts.
// Usage: node scripts/cards.mjs http://localhost:8123/tt-games   (Playwright has to be installed globally)
import { createRequire } from "node:module"
import { execSync } from "node:child_process"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
const { chromium } = createRequire(path.join(execSync("npm root -g").toString().trim(), "x.js"))("playwright")
const site = process.argv[2]
const out = path.join(import.meta.dirname, "../public")
mkdirSync(`${out}/media/cards`, { recursive: true })

const film = (id) => `/media/film/${id}-trailer.webp`
/** file: [title, line, art, colour, where the art is centred] */
const cards = {
  home: ["TT Games", "Forgotten heroes, furious families and one very small drop", "/media/depth/unremembered/s-mask.webp", "#e7b45c"],
  games: ["The games", "Six worlds, one studio", "/media/depth/zero-point/s-warden.webp", "#e7b45c"],
  reel: ["Trailers", "Cut from the games themselves", film("abyssal-slime"), "#e7b45c"],
  roadmap: ["Done, and next", "Every date, every next step", "/media/depth/unremembered/s-lanterns.webp", "#e7b45c"],
  tuffie: ["Your Tuffie", "Hatch it, feed it, send it out into the games", "", "#e7b45c"],
  wall: ["The wall", "Pin a note. The studio answers.", "", "#e7b45c"],
  apps: ["Built on the side", "Six tools from the studio", "/media/apps/skepnad-astronaut.webp", "#e7b45c"],
  "zero-point": ["Zero Point: Recalled", "She promised to be home in nine minutes", "/media/depth/zero-point/s-stones.webp", "#5fe3bd"],
  "abyssal-slime": ["Abyssal Slime", "Three kilometres down, with a saw for a ceiling", film("abyssal-slime"), "#8be36a"],
  unremembered: ["Unremembered", "A man with no memory. An Order that steals names.", film("unremembered"), "#e2d2ac"],
  waterdrop: ["Waterdrop Survivor", "It only wants to be the lake again", "/media/depth/waterdrop/s-lake.webp", "#59c3f0"],
  hnt: ["HnT", "Father and son. One night. Fourteen maps.", film("hnt"), "#ff8a3c"],
  overlev: ["Överlev", "A pawn that fell off the board", film("overlev"), "#ff6f61"],
  clipper: ["Clipper", "Paste a link, get vertical clips with captions", "/media/depth/zero-point/s-ice.webp", "#ff8258"],
  spright: ["Spright", "From one picture to a finished sprite sheet", film("hnt"), "#f5a742"],
  gungvagen: ["Gungvågen", "Your phone, balanced on a battery, weighs a gram", "", "#7fd6a0"],
  skepnad: ["Skepnad", "Be somebody else on camera, live", "/media/apps/skepnad-pirate.webp", "#e173e6"],
  "ai-detector": ["AI Slop Detector", "Is this clip made by a machine?", "/media/apps/skepnad-robot.webp", "#6fc8ea"],
  "the-maker": ["The Maker", "Spin for an idea, leave with a plan", "", "#ead06a"],
}
const scale = `<svg viewBox="0 0 200 120" style="position:absolute;right:20px;bottom:110px;width:600px"><g transform="rotate(-7 100 80)"><rect x="22" y="62" width="156" height="11" rx="5.5" fill="#20261f" stroke="#7fd6a0" stroke-width="2"/><path d="M128 60h34l-5-9h-34z" fill="#efe6d2"/></g><circle cx="100" cy="87" r="13" fill="#7fd6a0"/><circle cx="100" cy="87" r="4.5" fill="#20261f"/><path d="M14 101h172" stroke="#8b7650" stroke-width="2"/></svg>`
const reels = `<div style="position:absolute;right:70px;top:150px;font:600 84px/1.45 var(--font-display);color:#efe6d2"><div style="border-left:7px solid #ead06a;padding-left:26px">Cozy farm</div><div style="border-left:7px solid #ead06a;padding-left:26px;margin-top:18px;color:#ead06a">with voxels</div></div>`

const page = await (await chromium.launch()).newPage({ viewport: { width: 1200, height: 630 } })
// A grown Tuffie to pose for its own cards.
await page.addInitScript(() => {
  localStorage.setItem("tt-motion", "paused")
  localStorage.setItem("tt-fan-v1", JSON.stringify({ v: 1, account: { name: "x", tuffie: "Tuffie", color: "gold", since: 0 }, xp: 900 }))
})
await page.goto(`${site}/tuffie/`)
const tuffie = await page.locator(".den-pet svg").first().evaluate((el) => el.outerHTML)
const poses = {
  tuffie: `<div style="position:absolute;right:120px;top:70px;width:500px">${tuffie}</div>`,
  wall: `<div style="position:absolute;right:330px;top:230px;width:300px">${tuffie}</div><div style="position:absolute;right:70px;top:90px;width:360px;padding:30px 32px;background:#e7b45c;color:#1a1208;transform:rotate(4deg);font:600 44px/1.1 var(--font-display)">When can I play this?</div>`,
  gungvagen: scale,
  "the-maker": reels,
}
for (const [file, [title, line, art, color]] of Object.entries(cards)) {
  await page.evaluate(
    ([site, title, line, art, color, extra]) => {
      document.body.innerHTML = `<div style="position:fixed;inset:0;z-index:99;background:#0b0908;overflow:hidden">
        ${art ? `<img src="${site}${art}" style="position:absolute;right:0;top:0;width:900px;height:630px;object-fit:cover;object-position:50% 22%">` : `<div style="position:absolute;inset:0;background:radial-gradient(60% 80% at 75% 50%, ${color}44, transparent)"></div>${extra}`}
        <div style="position:absolute;inset:0;background:#0b0908;clip-path:polygon(0 0,560px 0,430px 100%,0 100%)"></div>
        <div style="position:absolute;inset:0;background:${color};clip-path:polygon(560px 0,569px 0,439px 100%,430px 100%)"></div>
        <img src="${site}/brand/tt-logo-small.webp" style="position:absolute;left:52px;top:44px;height:112px">
        <div style="position:absolute;left:56px;bottom:56px;width:410px">
          <div id="t" style="font:600 76px/0.98 var(--font-display);letter-spacing:-0.03em;color:#f3ead8;overflow-wrap:break-word">${title}</div>
          <div style="font:400 27px/1.35 var(--font-geist);color:${color};margin-top:22px;width:350px">${line}</div>
        </div></div>`
      const t = document.getElementById("t")
      for (let s = 76; t.scrollWidth > 400 && s > 40; s -= 2) t.style.fontSize = `${s}px`
    },
    [site, title, line, art, color, poses[file] ?? ""],
  )
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => {}))]))
  await page.screenshot({ path: `${out}/media/cards/${file}.jpg`, type: "jpeg", quality: 84 })
}
const icon = readFileSync(path.join(import.meta.dirname, "../src/app/icon.svg"), "utf8")
for (const size of [180, 192, 512]) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<body style="margin:0">${icon.replace("<svg", '<svg style="display:block;width:100vw"')}`)
  await page.screenshot({ path: size === 180 ? `${out}/../src/app/apple-icon.png` : `${out}/brand/icon-${size}.png` })
}
writeFileSync(`${out}/app.webmanifest`, JSON.stringify({ name: "TT Games", short_name: "TT Games", start_url: "./", scope: "./", display: "standalone", background_color: "#0b0908", theme_color: "#0b0908", icons: [192, 512].map((s) => ({ src: `brand/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png", purpose: "any maskable" })) }) + "\n")
await page.context().browser().close()
