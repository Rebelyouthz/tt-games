// The opening sting: the TT Games mark pours over black and runs off the picture, frame by frame
// with transparency, so the film that follows shows through the last drips.
// It is the same shader as the page change on the site. Usage: node scripts/reel/sting.cjs <outDir>
const { chromium } = require("playwright")
const fs = require("fs")
const path = require("path")
const ts = require(path.resolve(__dirname, "../../node_modules/typescript"))

const out = process.argv[2]
const FPS = 30
const root = path.resolve(__dirname, "../..")
const js = ts
  .transpileModule(fs.readFileSync(path.join(root, "src/lib/pour-gl.ts"), "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } })
  .outputText.replace(/^export /gm, "")
const logo = "data:image/webp;base64," + fs.readFileSync(path.join(root, "public/brand/tt-logo.webp")).toString("base64")

;(async () => {
  fs.mkdirSync(out, { recursive: true })
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] })
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } })
  await p.setContent(`<style>*{margin:0}html,body{background:transparent;overflow:hidden}canvas{position:fixed;inset:0;width:1920px;height:1080px}</style><canvas id="c"></canvas><script type="module">${js}
    const img = new Image(); img.src = "${logo}"; await img.decode()
    const pour = createPour(document.getElementById("c"), img); pour.resize()
    window.shot = (s) => { pour.draw(s); return document.getElementById("c").toDataURL("image/png") }
  </script>`)
  await p.waitForFunction(() => window.shot)
  const clamp = (n) => Math.min(1, Math.max(0, n))
  const mix = (a, c, t) => a + (c - a) * t
  const COVER = 0.72
  const HOLD = 1.55
  const DRAIN = 0.95
  const n = Math.round((HOLD + DRAIN) * FPS)
  for (let i = 0; i < n; i++) {
    const t = i / FPS
    const c = clamp(t / COVER)
    const d = clamp((t - HOLD) / DRAIN)
    const e = d * d * (1.6 - 0.6 * d)
    const cover = c < 0.5 ? 2 * c * c : 1 - (-2 * c + 2) ** 2 / 2
    const url = await p.evaluate((s) => window.shot(s), {
      time: t,
      front: mix(-0.52, 1.16, cover) + Math.max(0, t - COVER) * 2.4,
      back: d > 0 ? mix(-0.32, 1.34, e) : -2,
      logoY: mix(-0.42, 0.47, 1 - (1 - c) ** 2.2) + e * 0.95,
      melt: d > 0 ? d * 1.1 : Math.max(0, t - 0.7) * 0.04,
      logo: 1,
    })
    fs.writeFileSync(path.join(out, `s${String(i).padStart(3, "0")}.png`), Buffer.from(url.split(",")[1], "base64"))
  }
  await b.close()
})()
