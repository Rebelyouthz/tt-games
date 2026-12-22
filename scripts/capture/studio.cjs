// Films a web build on a virtual clock (see record.cjs for the clock itself): every frame the
// page's time moves exactly 1/fps before a screenshot, so footage is smooth however slowly the
// machine draws it. Shots are piped straight into ffmpeg, and each shot also gets a list of what
// happened in it (kills, hits, level-ups), which the trailer cutter uses to place sound.
const { chromium } = require("playwright")
const { spawn } = require("child_process")
const fs = require("fs")
const path = require("path")

const clock = fs.readFileSync(path.join(__dirname, "record.cjs"), "utf8").match(/const clock = `([\s\S]*?)`\n/)[1]

async function studio(url, out, { width = 1920, height = 1080, fps = 30, css = "", init, args = [], ...context } = {}) {
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required", ...args] })
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, ...context })
  await ctx.addInitScript(clock)
  if (init) await ctx.addInitScript(init.fn, init.arg)
  const p = await ctx.newPage()
  p.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 200)))
  await p.goto(url, { waitUntil: "load", timeout: 90000 })
  if (css) await p.addStyleTag({ content: css })
  const cdp = await ctx.newCDPSession(p)
  const dt = 1000 / fps

  /** Let the game run without filming. `tick` may steer it. */
  const run = async (ms, tick, step = dt) => {
    for (let t = 0, i = 0; t < ms; t += step, i++) {
      if (tick && (await tick(t, i)) === "stop") return t
      await p.evaluate((s) => window.__vtStep(s), step)
      if (i % 4 === 0) await p.waitForTimeout(4)
    }
    return ms
  }

  /** Film `seconds`. `tick(t, i)` steers and may return events for the sound list, or "stop". */
  const film = async (name, seconds, tick) => {
    const file = path.join(out, `${name}.mp4`)
    const enc = spawn("ffmpeg", ["-hide_banner", "-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(fps), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "13", "-pix_fmt", "yuv420p", file], { stdio: ["pipe", "inherit", "inherit"] })
    const events = []
    const frames = Math.round(seconds * fps)
    const began = Date.now()
    let n = 0
    for (; n < frames; n++) {
      const got = tick && (await tick(n * dt, n))
      if (got === "stop") break
      if (Array.isArray(got)) for (const e of got) events.push({ t: +(n / fps).toFixed(3), e })
      await p.evaluate((s) => window.__vtStep(s), dt)
      const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 93, optimizeForSpeed: true })
      if (!enc.stdin.write(Buffer.from(data, "base64"))) await new Promise((r) => enc.stdin.once("drain", r))
    }
    enc.stdin.end()
    await new Promise((r) => enc.on("close", r))
    fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify(events))
    console.log(`${name}: ${(n / fps).toFixed(1)} s filmed, ${((Date.now() - began) / n).toFixed(0)} ms a frame, ${events.length} events`)
  }
  const still = (name) => p.screenshot({ path: path.join(out, `${name}.jpg`), type: "jpeg", quality: 85 })
  return { p, run, film, still, close: () => browser.close() }
}

module.exports = { studio }
