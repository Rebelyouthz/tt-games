// Records a web build frame by frame on a virtual clock, so a slow software renderer still
// gives smooth footage: the page's requestAnimationFrame, performance.now, Date and timers are
// replaced, and every frame the clock moves exactly 1/fps before a screenshot is taken.
// Usage: node scripts/capture/record.cjs <game> <outDir> <seconds> [fps] [width] [height]
// Needs Playwright (Chromium) and ffmpeg. Games and their bots are defined below.
const { chromium } = require("playwright")
const fs = require("fs")
const path = require("path")
const { execFileSync } = require("child_process")

const [game, out, seconds = "20", fpsArg = "30", W = "1920", H = "1080"] = process.argv.slice(2)
const fps = Number(fpsArg)
const dt = 1000 / fps

const clock = `(() => {
  let now = 0
  const start = Date.now()
  const RealDate = Date
  const raf = new Map(); let rafId = 0
  const timers = new Map(); let timerId = 0
  performance.now = () => now
  class VDate extends RealDate {
    constructor(...a) { a.length ? super(...a) : super(start + now) }
    static now() { return start + now }
  }
  window.Date = VDate
  window.requestAnimationFrame = (cb) => { raf.set(++rafId, cb); return rafId }
  window.cancelAnimationFrame = (id) => { raf.delete(id) }
  window.setTimeout = (cb, ms = 0, ...args) => { timers.set(++timerId, { at: now + Math.max(0, +ms || 0), cb, args, every: 0 }); return timerId }
  window.setInterval = (cb, ms = 0, ...args) => { const e = Math.max(1, +ms || 0); timers.set(++timerId, { at: now + e, cb, args, every: e }); return timerId }
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id) }
  window.__vtNow = () => now
  window.__vtStep = (step) => {
    const target = now + step
    for (let guard = 0; guard < 5000; guard++) {
      let id = null, t = null
      for (const [k, v] of timers) if (v.at <= target && (!t || v.at < t.at)) { id = k; t = v }
      if (!t) break
      now = Math.max(now, t.at)
      if (t.every) t.at += t.every; else timers.delete(id)
      try { typeof t.cb === "function" ? t.cb(...t.args) : (0, eval)(t.cb) } catch (e) { console.error(e) }
    }
    now = target
    const cbs = [...raf.values()]; raf.clear()
    for (const cb of cbs) { try { cb(now) } catch (e) { console.error(e) } }
  }
})()`

/** Each game: where it lives, how to get into play, and how the bot plays. */
const games = {
  pixi: {
    url: "https://rebelyouthz.github.io/waterdroppixi-2026-10-02/",
    // The software renderer paints anything with backdrop-filter as a black box, so the filter
    // is switched off for the capture; toasts are hidden so they never cover the action.
    css: "*, *::before, *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; } .toast-host { display: none !important; }",
    /** Close "While you were out" and other reward screens. */
    async dismiss(p) {
      const btn = p.locator(".reward-overlay button, .modal-overlay button:has-text('CONTINUE')").first()
      if (await btn.isVisible().catch(() => false)) {
        await btn.click().catch(() => {})
        return true
      }
      // A.I.D.A. story dialogue: answer with the first option, or tap to continue.
      return p.evaluate(() => {
        for (const el of document.querySelectorAll("body *")) {
          if (el.children.length > 30 || !/A\.I\.D\.A\./.test(el.textContent || "")) continue
          const r = el.getBoundingClientRect()
          if (r.width < 240 || r.height < 80 || r.height > innerHeight * 0.8) continue
          const b = [...el.querySelectorAll("button, [role=button]")].find((x) => x.getBoundingClientRect().width > 0)
          if (b) {
            b.click()
            return true
          }
        }
        return false
      })
    },
    async enter(p, run) {
      await run(3000)
      await p.getByText("Emberkin").first().click().catch(() => {})
      await p.fill("input", "TimmieTooth").catch(() => {})
      await p.getByText("BEGIN JOURNEY").first().click()
      await run(2500)
      await p.getByText("START GAME").first().click()
      await run(1500)
      const skip = p.getByText(/SKIP/).first()
      if (await skip.isVisible().catch(() => false)) await skip.click()
      await run(2500)
    },
    /** Circle-strafe through the swarm, dash now and then, pick the first card on level-up. */
    bot(p, t) {
      const seg = Math.floor(t / 1400) % 8
      const dirs = [["w"], ["w", "d"], ["d"], ["s", "d"], ["s"], ["s", "a"], ["a"], ["w", "a"]]
      return { keys: dirs[seg], dash: t % 4200 < dt, aim: [0.5 + Math.cos(t / 700) * 0.25, 0.5 + Math.sin(t / 700) * 0.22] }
    },
  },
  overlev: {
    serve: "/home/user/rebelyouthz/instinct",
    url: "http://localhost:8711/",
    async enter(p, run) {
      await run(2500)
      const skip = p.getByText("HOPPA ÖVER").first()
      if (await skip.isVisible().catch(() => false)) await skip.click()
      await run(800)
      await p.getByText("STARTA RUN", { exact: true }).first().click()
      await run(1500)
    },
    bot(p, t) {
      const seg = Math.floor(t / 1200) % 8
      const dirs = [["w"], ["w", "d"], ["d"], ["s", "d"], ["s"], ["s", "a"], ["a"], ["w", "a"]]
      return { keys: dirs[seg], aim: [0.5 + Math.cos(t / 600) * 0.3, 0.5 + Math.sin(t / 600) * 0.25] }
    },
  },
}

/** Level-up and reward screens: pick the first offered card so the run keeps going. */
async function pickCards(p) {
  return p.evaluate(() => {
    const re = /level up|choose|pick|välj en|nivå/i
    for (const el of document.querySelectorAll("body *")) {
      if (el.children.length > 40) continue
      const r = el.getBoundingClientRect()
      if (r.width < 200 || r.height < 120 || !re.test(el.textContent || "")) continue
      const b = el.querySelector("button, [role=button], .card")
      if (b && b.getBoundingClientRect().width > 0) { b.click(); return true }
    }
    return false
  })
}

;(async () => {
  const g = games[game]
  if (!g) throw new Error(`unknown game ${game}`)
  fs.mkdirSync(out, { recursive: true })
  let server = null
  if (g.serve) {
    const http = require("http")
    const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".json": "application/json" }
    server = http.createServer((q, r) => {
      const f = path.join(g.serve, q.url === "/" ? "index.html" : decodeURIComponent(q.url.split("?")[0]))
      fs.readFile(f, (e, d) => (e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { "Content-Type": types[path.extname(f)] ?? "application/octet-stream" }), r.end(d))))
    }).listen(8711)
  }
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"] })
  const ctx = await browser.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 })
  await ctx.addInitScript(clock)
  const p = await ctx.newPage()
  p.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 160)))
  await p.goto(g.url, { waitUntil: "load", timeout: 60000 })
  // Let the build boot: advance the virtual clock while real promises and fetches settle.
  const run = async (ms) => {
    for (let t = 0; t < ms; t += 100) {
      await p.evaluate((s) => window.__vtStep(s), 100)
      await p.waitForTimeout(15)
    }
  }
  if (g.css) await p.addStyleTag({ content: g.css })
  await g.enter(p, run)

  const frames = Math.round(Number(seconds) * fps)
  const held = new Set()
  for (let i = 0; i < frames; i++) {
    const t = i * dt
    const act = g.bot(p, t)
    for (const k of [...held]) if (!act.keys.includes(k)) { await p.keyboard.up(k); held.delete(k) }
    for (const k of act.keys) if (!held.has(k)) { await p.keyboard.down(k); held.add(k) }
    if (act.dash) await p.keyboard.press("Space")
    if (act.aim) await p.mouse.move(act.aim[0] * +W, act.aim[1] * +H)
    if (i % 15 === 0 && g.dismiss && (await g.dismiss(p))) process.stdout.write(`dismissed a screen at ${(t / 1000).toFixed(1)}s\n`)
    if (i % 15 === 0 && (await pickCards(p))) process.stdout.write(`picked a card at ${(t / 1000).toFixed(1)}s\n`)
    await p.evaluate((s) => window.__vtStep(s), dt)
    await p.screenshot({ path: path.join(out, `f${String(i).padStart(5, "0")}.jpg`), type: "jpeg", quality: 92 })
    if (i % 60 === 0) process.stdout.write(`frame ${i}/${frames}\n`)
  }
  await browser.close()
  server?.close()
  execFileSync("ffmpeg", ["-hide_banner", "-v", "error", "-y", "-framerate", String(fps), "-i", path.join(out, "f%05d.jpg"), "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-pix_fmt", "yuv420p", path.join(out, `${game}.mp4`)])
  console.log("wrote", path.join(out, `${game}.mp4`))
})()
