// Films Sandbox 2.0, the Three.js build of Waterdrop Survivor from spring 2026.
// Usage: node scripts/capture/sandbox.cjs <outDir> [url]   (serve the repository's folder first)
const { studio } = require("./studio.cjs")
const [out, url = "http://localhost:8714/sandbox.html"] = process.argv.slice(2)

;(async () => {
  const s = await studio(url, out, { width: 1280, height: 720, css: "*{backdrop-filter:none!important}" })
  const steer = (n) =>
    s.p.evaluate((n) => {
      const a = n / 26
      try {
        joystickLeft.x = Math.cos(a) * 0.9
        joystickLeft.y = Math.sin(a) * 0.9
        joystickLeft.active = true
      } catch {}
    }, n)
  let n = 0
  await s.run(5200, () => steer(n++ * 2), 80)
  await s.film("ras", 4, () => steer(n++))
  await s.close()
})().catch((e) => {
  console.log("Error", e.message.slice(0, 200))
  process.exit(1)
})
