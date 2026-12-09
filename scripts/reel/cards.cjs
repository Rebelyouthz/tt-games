// Renders title cards and designed frames for the reels with the site's own type.
// Usage: node scripts/reel/cards.cjs <outDir>
const { chromium } = require("playwright")
const path = require("path")
const fs = require("fs")
const out = process.argv[2]
const root = path.resolve(__dirname, "../..")
fs.mkdirSync(out, { recursive: true })
const img = (p) => "data:image/" + (p.endsWith(".png") ? "png" : p.endsWith(".webp") ? "webp" : "jpeg") + ";base64," + fs.readFileSync(path.join(root, p)).toString("base64")
const raw = (p) => "data:image/png;base64," + fs.readFileSync(p).toString("base64")
const cinzel = "data:font/woff;base64," + fs.readFileSync(path.join(root, "public/fonts/cinzel-700.woff")).toString("base64")

const base = `
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Geist+Mono:wght@400;500&family=Geist:wght@400;600&display=block" rel="stylesheet">
<style>
@font-face{font-family:Cinzel;src:url(${cinzel}) format("woff");font-weight:700}
*{margin:0;box-sizing:border-box}
html,body{width:1920px;height:1080px;background:transparent;color:#efe6d8;overflow:hidden}
.mono{font-family:"Geist Mono";text-transform:uppercase;letter-spacing:.32em;font-size:22px;color:#e4b15a}
.title{font-family:Fraunces;font-variation-settings:"opsz" 144,"SOFT" 30,"WONK" 1;font-weight:800;letter-spacing:-.035em;line-height:.86}
.sub{font-family:Fraunces;font-style:italic;font-weight:350;font-variation-settings:"opsz" 72;font-size:52px;color:#f3e2c0}
.cinzel{font-family:Cinzel;letter-spacing:.42em;font-size:24px;color:#f3e2c0}
.l3{position:absolute;left:120px;bottom:120px;right:120px}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,7,10,.88),rgba(8,7,10,.35) 48%,transparent 70%),linear-gradient(0deg,rgba(8,7,10,.85),transparent 45%)}
.rule{width:120px;height:2px;background:linear-gradient(90deg,#e4b15a,transparent);margin:28px 0}
.sub-cap{position:absolute;left:50%;bottom:86px;transform:translateX(-50%);max-width:1500px;text-align:center;font-family:Fraunces;font-style:italic;font-weight:380;font-variation-settings:"opsz" 48;font-size:46px;line-height:1.25;color:#fbf3e4;text-shadow:0 2px 18px rgba(0,0,0,.95),0 0 2px #000}
.who{display:block;font-family:"Geist Mono";font-style:normal;font-size:18px;letter-spacing:.34em;color:#e4b15a;margin-bottom:14px;text-transform:uppercase}
</style>`

const lower = (kicker, title, sub, meta, size = 210, color = "#efe6d8") => `${base}<div class="shade"></div><div class="l3"><p class="mono">${kicker}</p><div class="rule"></div><h1 class="title" style="font-size:${size}px;color:${color}">${title}</h1><p class="sub" style="margin-top:26px">${sub}</p><p class="mono" style="margin-top:34px;color:#b7aa9a;letter-spacing:.22em;font-size:19px">${meta}</p></div>`

const cards = {
  "logo": `${base}<body style="background:#08070a"><div style="position:absolute;inset:0;display:grid;place-items:center"><div style="text-align:center"><img src="${img("public/brand/tt-logo.webp")}" style="width:1020px;filter:drop-shadow(0 30px 80px rgba(192,36,28,.35))"><p class="mono" style="margin-top:34px;letter-spacing:.6em">Reel · 2026</p></div></div>`,
  "logo-crate": `${base}<body style="background:#08070a"><div style="position:absolute;inset:0;display:grid;place-items:center"><div style="text-align:center"><img src="${img("public/brand/tt-logo.webp")}" style="width:880px;filter:drop-shadow(0 30px 80px rgba(192,36,28,.35))"><p class="mono" style="margin-top:34px;letter-spacing:.6em">Unremembered · Chapter I</p></div></div>`,
  "outro": `${base}<body style="background:#08070a"><div style="position:absolute;inset:0;display:grid;place-items:center"><div style="text-align:center"><img src="${img("public/brand/tt-logo.webp")}" style="width:760px"><p class="title" style="font-size:96px;margin-top:40px;font-weight:600;font-style:italic">Games made after dark.</p><p class="mono" style="margin-top:30px;color:#b7aa9a">Unremembered · HnT · Waterdrop Survivor · Överlev</p></div></div>`,
  "t-unremembered": lower("Chapter I · Godot 4.7", "Unremembered", "Memories of the Forgotten.", "Open-world hack and slash · Cozy grimdark", 230, "#f6e2b8"),
  "t-hnt": lower("Chapter II · Godot 4.7", "HnT", "Father and Son. Revenge &amp; therapy.", "Co-op beat 'em up · 14 maps · couch or online", 300, "#ffd7a8"),
  "t-waterdrop": lower("Chapter III · Feb → Nov 2026", "Waterdrop<br>Survivor", "One drop. Twelve builds. Still trying to get home.", "Three.js → React canvas → PixiJS → Godot → Base44", 190, "#e8f1ff"),
  "t-remnant": lower("Waterdrop Survivor", "Remnant", "The lake remembers what you were.", "Chapter 2 · Echoes of the Crash", 230, "#c9f7d6"),
  "t-overlev": lower("Chapter IV · TimmieTooth × Instinct", "Överlev", "Survive the night. Build the camp. Take the king.", "Canvas survivor · Kista, after midnight", 230, "#ffe08a"),
}

// Narrator and dialogue lines from Unremembered's intro script (docs/design/18-master-roadmap.md §3).
const subs = [
  ["Narrator", "In Vael, a name could be taken from you. So could everything attached to it."],
  ["Ash", "The names. The cells. All of it is in here."],
  ["The prisoner", "Then make them see it."],
  ["Commander", "You opened a sealed ward. Stole the register. Who else has seen it?"],
  ["Official", "Execution leaves a story. Stage Four leaves nothing to tell."],
  ["Harbour guard", "Subject alive. Destination: the southern quarantine."],
  ["Narrator", "By morning, the sea had returned something the Order had already written off."],
  ["Ash", "Where…?"],
]
subs.forEach(([who, line], i) => { cards[`sub-${i + 1}`] = `${base}<p class="sub-cap"><span class="who">${who}</span>“${line}”</p>` })
cards["crate-title"] = `${base}<body style="background:#08070a"><div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center"><div><p class="mono">Unremembered · Intro film</p><div class="rule" style="margin:28px auto"></div><h1 class="title" style="font-size:180px;font-style:italic;font-weight:600;color:#f6e2b8">Once Upon a Crate</h1><p class="sub" style="margin-top:30px;color:#b7aa9a">Twelve panels from the opening comic</p></div></div>`

// Waterdrop origin triptych: three phone captures from the February alpha.
const phones = process.argv[3]
if (phones) {
  const shot = (f) => `<div style="width:420px;height:910px;border-radius:56px;padding:14px;background:linear-gradient(160deg,#2a2630,#0d0c10);box-shadow:0 40px 120px rgba(0,0,0,.7),inset 0 0 0 2px rgba(255,255,255,.08)"><div style="width:100%;height:100%;border-radius:44px;overflow:hidden;background:url(${raw(path.join(phones, f))}) center 0/cover"></div></div>`
  cards["wd-origin"] = `${base}<body style="background:radial-gradient(1200px 700px at 50% 120%,rgba(79,163,255,.25),transparent),#08070a"><div style="position:absolute;inset:0;display:flex;gap:70px;align-items:center;justify-content:center;padding-top:40px">${shot("IMG_1061.png")}${shot("IMG_1068.png")}${shot("IMG_1070.png")}</div><p class="mono" style="position:absolute;left:120px;top:90px">February 2026 · Alpha v0.001 → v0.390 · Three.js in a phone browser</p>`
}

;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  for (const [name, html] of Object.entries(cards)) {
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8">${html}</html>`, { waitUntil: "networkidle" })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: path.join(out, `${name}.png`), omitBackground: true })
  }
  await browser.close()
  console.log("cards:", Object.keys(cards).length)
})()
