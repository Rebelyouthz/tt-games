// Films Sandbox 2.0, the Three.js build of Waterdrop Survivor from spring 2026.
// Usage: node scripts/capture/sandbox.cjs <outDir> [url]   (serve the repository's folder first)
const { studio } = require("./studio.cjs")
const [out, url = "http://localhost:8714/sandbox.html"] = process.argv.slice(2)

const KEYS = ["KeyW", "KeyD", "KeyS", "KeyA"]

;(async () => {
  const s = await studio(url, out, { width: 1920, height: 1080, css: "*{backdrop-filter:none!important}" })
  // The game lowers its own detail when frames are slow. They always are here, so hold it.
  const steer = (held) =>
    s.p.evaluate(
      ([held, keys]) => {
        if (window.gameSettings) window.gameSettings.graphicsMode = "manual"
        for (const code of keys) document.dispatchEvent(new KeyboardEvent(held.includes(code) ? "keydown" : "keyup", { code, bubbles: true }))
      },
      [held, KEYS],
    )
  // Out of the pit, towards the first slimes, then a turn around them.
  const path = (t) => (t < 700 ? ["KeyA", "KeyW"] : t < 1500 ? ["KeyA"] : t < 2500 ? ["KeyS", "KeyA"] : t < 3400 ? ["KeyD"] : ["KeyD", "KeyW"])
  await s.run(6400, () => steer([]), 60)
  await s.film("ras", 4.4, (t) => steer(path(t)))
  await s.close()
})().catch((e) => {
  console.log("Error", e.message.slice(0, 200))
  process.exit(1)
})
