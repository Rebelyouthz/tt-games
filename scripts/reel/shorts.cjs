// Vertical highlights (9:16) from landscape gameplay, the way clipping tools follow a face:
// here the crop follows the action. Motion is measured per column on a small greyscale copy,
// the busiest window is picked when no start is given, and the crop centre glides after the
// motion with a damped follow. A hook sits on top, the game and the TT mark at the bottom.
// Usage: node scripts/reel/shorts.cjs [jobId ...]   (NODE_PATH must reach Playwright)
const { execFileSync } = require("child_process")
const fs = require("fs")
const path = require("path")
const os = require("os")

const root = path.resolve(__dirname, "../..")
const media = path.join(root, "public/media")
const outDir = path.join(media, "shorts")
const capture = process.env.CAPTURE_DIR || "/tmp/tt-capture"
// Full-HD versions for posting (TikTok, Shorts, Reels) stay out of the repo.
const postDir = process.env.POST_DIR || path.join(root, ".shorts-post")

/** dur in seconds; start null = pick the busiest window. */
const jobs = [
  { id: "unremembered", src: `${media}/unremembered-highlight.mp4`, start: 2.2, dur: 5.5, hook: "Light, light, heavy.|The neck comes away.", title: "Unremembered", sub: "An HD-2D action RPG · in development", accent: "#f1d9a8" },
  { id: "hnt", src: `${media}/hnt-highlight.mp4`, start: 0, dur: 6.5, hook: "Dad and son vs.|a therapy invoice.", title: "HnT", sub: "Co-op beat ’em up · 14 maps", accent: "#ffb877" },
  { id: "remnant", src: `${media}/remnant-highlight.mp4`, start: 0, dur: 8, hook: "The lake remembers|what you were.", title: "Waterdrop Survivor: Remnant", sub: "Chapter 2 · Echoes of the Crash", accent: "#bff3cf" },
  { id: "overlev", src: `${capture}/overlev/overlev.mp4`, start: null, dur: 14, hook: "You’re the pawn.|The rooks hunt in straight lines.", title: "Överlev", sub: "Survive the night · take the King", accent: "#ffe08a" },
  { id: "waterdrop", src: `${capture}/pixi3/pixi.mp4`, start: null, dur: 7, hook: "One drop of water.|One very big swarm.", title: "Waterdrop Survivor", sub: "Free in your browser", accent: "#8fd4ff" },
]

const W = 1080
const H = 1920
const FG_H = 1350 // the tracked crop, 4:5, between the hook and the footer
const TOP = 300

const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-v", "error", "-y", ...args], { maxBuffer: 1 << 30 })
const probe = (f) => {
  const [w, h, d] = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "csv=p=0:s=,", f]).toString().trim().split(/[,\n]/)
  return { w: +w, h: +h, d: +d }
}

/** Per-frame motion energy and its column centroid, from a 160×90 greyscale copy at 10 fps. */
function motion(src, start, dur) {
  const gw = 160
  const gh = 90
  const raw = ff(["-ss", String(start), ...(dur ? ["-t", String(dur)] : []), "-i", src, "-vf", `fps=10,scale=${gw}:${gh},format=gray`, "-f", "rawvideo", "-"])
  const n = Math.floor(raw.length / (gw * gh))
  const frames = []
  for (let i = 1; i < n; i++) {
    let e = 0
    let cx = 0
    let black = 0
    let count = 0
    // Ignore the outer HUD band (top and bottom 12%) so health bars do not steer the crop.
    for (let y = Math.floor(gh * 0.12); y < gh * 0.88; y++) {
      for (let x = 0; x < gw; x++) {
        const v = raw[i * gw * gh + y * gw + x]
        count++
        if (v <= 1) black++
        const d = Math.abs(v - raw[(i - 1) * gw * gh + y * gw + x])
        if (d > 12) {
          e += d
          cx += d * x
        }
      }
    }
    // More than 1% pure black: a panel the software renderer could not draw, or a loading screen.
    frames.push({ t: i / 10, e, cx: e ? cx / e / gw : 0.5, bad: black / count > 0.01 })
  }
  return frames
}

function busiestWindow(src, dur) {
  const { d } = probe(src)
  const f = motion(src, 0, 0)
  let best = 2
  let bestSum = -1
  for (let s = 2; s + dur <= d - 0.5; s += 0.5) {
    const win = f.filter((x) => x.t >= s - 0.2 && x.t < s + dur + 0.2)
    if (win.some((x) => x.bad)) continue
    const sum = win.reduce((a, x) => a + x.e, 0)
    if (sum > bestSum) {
      bestSum = sum
      best = s
    }
  }
  return best
}

/** Crop x per tenth of a second: centroid, weighted toward centre when motion is weak, then a damped follow. */
function cropPath(src, start, dur, cw, sw) {
  const f = motion(src, start, dur)
  const maxE = Math.max(1, ...f.map((x) => x.e))
  let pos = 0.5
  let vel = 0
  return f.map(({ t, e, cx }) => {
    const w = Math.min(1, e / (maxE * 0.35))
    const target = 0.5 + (cx - 0.5) * w
    // critically damped spring toward the target
    const k = 14
    vel += (k * (target - pos) - 2 * Math.sqrt(k) * vel) * 0.1
    pos += vel * 0.1
    const x = Math.round(Math.max(0, Math.min(sw - cw, pos * sw - cw / 2)))
    return { t, x }
  })
}

async function cards(job, dir) {
  const { chromium } = require("playwright")
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: W, height: H } })
  const logo = "data:image/webp;base64," + fs.readFileSync(path.join(root, "public/brand/tt-logo.webp")).toString("base64")
  const [l1, l2] = job.hook.split("|")
  const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Geist+Mono:wght@500&display=block" rel="stylesheet">
<style>*{margin:0}html,body{width:${W}px;height:${H}px;background:transparent;overflow:hidden}
.top{position:absolute;left:0;right:0;top:0;height:${TOP}px;display:grid;place-content:center;text-align:center;padding:0 70px}
.h1{font-family:Fraunces;font-variation-settings:"opsz" 144,"SOFT" 30,"WONK" 1;font-weight:760;font-size:74px;line-height:1;letter-spacing:-.03em;color:#fbf3e4;text-shadow:0 6px 30px rgba(0,0,0,.7)}
.h2{margin-top:14px;font-family:Fraunces;font-style:italic;font-weight:420;font-size:60px;line-height:1.05;color:${job.accent};text-shadow:0 6px 30px rgba(0,0,0,.7)}
.foot{position:absolute;left:0;right:0;bottom:0;height:${H - TOP - FG_H}px;display:flex;align-items:center;justify-content:space-between;padding:0 70px;background:linear-gradient(0deg,rgba(8,7,10,.92),rgba(8,7,10,.55))}
.t{font-family:Fraunces;font-weight:640;font-size:56px;letter-spacing:-.02em;color:#fbf3e4}
.s{margin-top:10px;font-family:"Geist Mono";font-size:22px;letter-spacing:.22em;text-transform:uppercase;color:#e4b15a}
img{height:120px}</style></head><body>
<div class="top"><p class="h1">${l1}</p>${l2 ? `<p class="h2">${l2}</p>` : ""}</div>
<div class="foot"><div><p class="t">${job.title}</p><p class="s">${job.sub}</p></div><img src="${logo}"></div></body></html>`
  await p.setContent(html, { waitUntil: "networkidle" })
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: path.join(dir, "overlay.png"), omitBackground: true })
  await b.close()
}

async function make(job) {
  if (!fs.existsSync(job.src)) {
    console.log(`skip ${job.id}: no source at ${job.src}`)
    return
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `short-${job.id}-`))
  const { w: sw, h: sh } = probe(job.src)
  const start = job.start ?? busiestWindow(job.src, job.dur)
  const ch = sh
  const cw = Math.round((ch * W) / FG_H / 2) * 2
  const track = cropPath(job.src, start, job.dur, cw, sw)
  fs.writeFileSync(path.join(dir, "cmds.txt"), track.map(({ t, x }) => `${t.toFixed(2)} crop@fg x ${x};`).join("\n"))
  await cards(job, dir)
  const x0 = track[0]?.x ?? Math.round((sw - cw) / 2)
  const graph = [
    `[0:v]split[a][b]`,
    `[a]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=40:3,eq=brightness=-0.32:saturation=0.75[bg]`,
    `[b]sendcmd=f='${path.join(dir, "cmds.txt")}',crop@fg=${cw}:${ch}:${x0}:0,scale=${W}:${FG_H}:flags=lanczos[fg]`,
    `[bg][fg]overlay=0:${TOP}[v1]`,
    `[v1][1:v]overlay=0:0,fade=in:d=0.35,fade=out:st=${(job.dur - 0.4).toFixed(2)}:d=0.4,format=yuv420p[v]`,
  ].join(";")
  const master = path.join(dir, "master.mp4")
  ff(["-ss", String(start), "-t", String(job.dur), "-i", job.src, "-loop", "1", "-i", path.join(dir, "overlay.png"), "-filter_complex", graph, "-map", "[v]", "-an", "-r", "30", "-c:v", "libx264", "-crf", "12", "-preset", "medium", "-t", String(job.dur), master])
  fs.mkdirSync(outDir, { recursive: true })
  const base = path.join(outDir, job.id)
  // Full-size short for posting, a 720p cut for the site.
  fs.mkdirSync(postDir, { recursive: true })
  ff(["-i", master, "-c:v", "libx264", "-crf", "19", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(postDir, `${job.id}-1080x1920.mp4`)])
  ff(["-i", master, "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libsvtav1", "-preset", "5", "-crf", "36", "-pix_fmt", "yuv420p10le", "-movflags", "+faststart", `${base}.av1.mp4`])
  ff(["-i", master, "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-crf", "24", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${base}.mp4`])
  ff(["-ss", String(Math.min(2, job.dur / 3)), "-i", master, "-frames:v", "1", "-vf", "scale=720:1280", "-c:v", "libwebp", "-quality", "78", `${base}.webp`])
  console.log(`${job.id}: start ${start}s, ${job.dur}s, crop ${cw}x${ch}`)
}

;(async () => {
  const only = process.argv.slice(2)
  for (const job of jobs) if (!only.length || only.includes(job.id)) await make(job)
})()
