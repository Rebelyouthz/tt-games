// Letters a trailer: each caption as three transparent plates (shade, line, sub line), so the cutter
// can move them on their own, and the end card as title, mark, closing line and address.
// Usage: node scripts/reel/type.cjs <spec.json> <outDir>
const { chromium } = require("playwright")
const fs = require("fs")
const path = require("path")

const [specFile, out] = process.argv.slice(2)
const t = JSON.parse(fs.readFileSync(specFile, "utf8"))
const logo = "data:image/webp;base64," + fs.readFileSync(path.resolve(__dirname, "../../public/brand/tt-logo.webp")).toString("base64")
const head = `<meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Geist+Mono:wght@500&display=block" rel="stylesheet">
<style>*{margin:0}html,body{width:1920px;height:1080px;background:transparent;overflow:hidden;color:#fbf3e4}
.shade{position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,7,10,.86),rgba(8,7,10,.35) 26%,transparent 48%)}
.cap{position:absolute;left:120px;bottom:112px;right:120px}
.c,.t{font-family:Fraunces;font-variation-settings:"opsz" 144,"SOFT" 30,"WONK" 1;text-shadow:0 6px 44px rgba(0,0,0,.65)}
.c{font-weight:740;font-size:124px;line-height:.92;letter-spacing:-.04em}
.s{margin-top:24px;font-family:Fraunces;font-style:italic;font-weight:420;font-size:48px;line-height:1.1;color:${t.accent};text-shadow:0 3px 20px rgba(0,0,0,.8)}
.small{bottom:52px}.small .c{font-size:78px}.small .s{font-size:36px;margin-top:12px}
.shade.low{background:linear-gradient(0deg,rgba(8,7,10,.94),rgba(8,7,10,.72) 15%,transparent 27%)}
.end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.t{font-weight:780;font-size:${t.title.length > 16 ? 158 : 210}px;letter-spacing:-.045em;line-height:.88;max-width:1700px}
.l{font-family:"Geist Mono";font-size:30px;letter-spacing:.16em;text-transform:uppercase;color:${t.accent};margin-top:44px}
.w{font-family:"Geist Mono";font-weight:500;font-size:38px;letter-spacing:.01em;color:#160d06;background:${t.accent};padding:16px 34px 18px;margin-top:46px;clip-path:polygon(18px 0,100% 0,calc(100% - 18px) 100%,0 100%)}
img{height:200px}.hide{visibility:hidden}</style>`

;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } })
  await p.setContent(`<!doctype html><html><head>${head}</head><body></body></html>`, { waitUntil: "load" })
  const faces = await p.evaluate(async () => (await Promise.all(['740 124px Fraunces', 'italic 420 48px Fraunces', '500 30px "Geist Mono"'].map((f) => document.fonts.load(f)))).map((x) => x.length))
  if (faces.includes(0)) throw new Error("the display fonts did not load")
  const plate = async (name, body) => {
    await p.evaluate(async (html) => {
      document.body.innerHTML = html
      await Promise.all([...document.images].map((i) => i.decode()))
      await document.fonts.ready
    }, body)
    await p.screenshot({ path: path.join(out, `${name}.png`), omitBackground: true })
  }
  for (const [i, s] of t.shots.entries()) {
    if (!s.caption) continue
    const cap = (c, u) => `<div class="cap ${s.small ? "small" : ""}"><p class="c ${c}">${s.caption}</p><p class="s ${u}">${s.sub ?? "&nbsp;"}</p></div>`
    await plate(`${i}-shade`, `<div class="shade ${s.small ? "low" : ""}"></div>`)
    await plate(`${i}-title`, cap("", "hide"))
    await plate(`${i}-sub`, cap("hide", ""))
  }
  // Always the same four things, one lit at a time: title, mark, closing line, where to go.
  const end = (lit) => {
    const v = (k) => (k === lit ? "" : "hide")
    return `<div class="end"><p class="t ${v("title")}">${t.title}</p><p class="l ${v("line")}">${t.line}</p><img class="${v("logo")}" style="margin-top:50px" src="${logo}"><p class="w ${v("site")}">${t.site}</p></div>`
  }
  for (const k of ["title", "logo", "line", "site"]) await plate(`end-${k}`, end(k))
  await b.close()
})()
