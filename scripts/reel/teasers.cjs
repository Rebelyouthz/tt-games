// A short trailer per game, built the way store trailers convert: gameplay in the first second
// with the hook on it, three feature beats with one-line captions, then the title and the call to
// action. Footage windows are picked by motion energy when no start is given.
// Usage: node scripts/reel/teasers.cjs [game ...]   (NODE_PATH must reach Playwright)
const { execFileSync } = require("child_process")
const fs = require("fs")
const path = require("path")
const os = require("os")

const root = path.resolve(__dirname, "../..")
const media = path.join(root, "public/media")
const film = path.join(media, "film")
const capture = process.env.CAPTURE_DIR || "/tmp/tt-capture"
const FPS = 30

const teasers = {
  waterdrop: {
    title: "Waterdrop Survivor",
    cta: "Play free in your browser",
    accent: "#8fd4ff",
    src: `${capture}/pixi3/pixi.mp4`,
    beats: [
      { auto: 3.6, caption: "One drop of water.", sub: "A broken station. A very big swarm." },
      { image: `${media}/waterdrop-forms.jpg`, dur: 3.4, caption: "Choose your form.", sub: "Six forms. A.I.D.A. awakens." },
      { auto: 3.6, caption: "Six weapons. Two bosses.", sub: "The first one is a rib snapped off the station." },
      { auto: 3.6, caption: "Get home.", sub: "Or come back to camp and try again." },
    ],
  },
  overlev: {
    title: "Överlev",
    cta: "Coming to the browser",
    accent: "#ffe08a",
    src: `${capture}/overlev/overlev.mp4`,
    beats: [
      { auto: 3.6, caption: "You are the pawn.", sub: "You fell off the board." },
      { auto: 3.6, caption: "Rooks hunt in straight lines.", sub: "Knights jump in L-shapes." },
      { auto: 3.6, caption: "Six zones of Kista.", sub: "The rain never stopped." },
      { auto: 3.4, caption: "Take the King.", sub: "He is still broadcasting from H2O-Core." },
    ],
  },
  unremembered: {
    title: "Unremembered",
    cta: "Wishlist on the TT Games site",
    accent: "#f1d9a8",
    src: `${media}/unremembered-highlight.mp4`,
    beats: [
      { start: 2.4, dur: 3.2, caption: "A man with no memory.", sub: "A sword he does not remember owning." },
      { image: `${media}/comic/crate-07.jpg`, dur: 3.4, caption: "An Order that steals names.", sub: "Stage Four leaves nothing to tell." },
      { start: 5.4, dur: 2.2, caption: "Light, light, heavy.", sub: "The neck comes away." },
      { image: `${media}/unremembered-title.jpg`, dur: 3.2, caption: "Vael is waiting.", sub: "An HD-2D action RPG." },
    ],
  },
  hnt: {
    title: "HnT",
    cta: "Wishlist on the TT Games site",
    accent: "#ffb877",
    src: `${media}/hnt-highlight.mp4`,
    beats: [
      { start: 0, dur: 3.2, caption: "One night.", sub: "Three nights ago, actually." },
      { image: `${media}/hnt-street.jpg`, dur: 3.2, caption: "Fourteen maps.", sub: "Dock Street to the Processing Floor." },
      { start: 3.2, dur: 3.2, caption: "A very personal invoice.", sub: "Father and Son. Couch or online." },
    ],
  },
}

const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-v", "error", "-y", ...args], { maxBuffer: 1 << 30 })
const dur = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString()
const cover = "scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1,fps=30"
const mid = (args, out) => ff([...args, "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-pix_fmt", "yuv420p", "-r", String(FPS), out])

/**
 * Motion energy per half second, to find the busiest stretches of a capture, and which half
 * seconds are unusable: more than 1% pure black in the middle of the frame means a panel the
 * software renderer could not draw, or a loading screen.
 */
function energy(src) {
  const gw = 160
  const gh = 90
  const raw = ff(["-i", src, "-vf", `fps=2,scale=${gw}:${gh}:flags=neighbor,format=gray`, "-f", "rawvideo", "-"])
  const n = Math.floor(raw.length / (gw * gh))
  const e = []
  const bad = []
  for (let i = 0; i < n; i++) {
    let s = 0
    let black = 0
    let count = 0
    for (let y = 9; y < 81; y++) {
      for (let x = 16; x < 144; x++) {
        const v = raw[i * gw * gh + y * gw + x]
        count++
        if (v <= 1) black++
        if (i > 0) s += Math.abs(v - raw[(i - 1) * gw * gh + y * gw + x])
      }
    }
    e.push(s)
    bad.push(black / count > 0.01)
  }
  return { e, bad }
}

/** Pick non-overlapping windows with the most motion, in time order. */
function pickWindows(src, lengths) {
  const { e, bad } = energy(src)
  const total = dur(src)
  const taken = []
  for (const len of lengths) {
    let best = null
    for (let s = 3; s + len < total - 1; s += 0.5) {
      if (taken.some((t) => s < t.s + t.len + 1.5 && t.s < s + len + 1.5)) continue
      const a = Math.floor(s * 2)
      const b = Math.ceil((s + len) * 2)
      if (bad.slice(a, b + 1).some(Boolean)) continue
      const sum = e.slice(a, b).reduce((x, y) => x + y, 0)
      if (!best || sum > best.sum) best = { s, len, sum }
    }
    if (best) taken.push(best)
  }
  return [...taken].sort((a, b) => a.s - b.s)
}

async function renderCards(t, dir) {
  const { chromium } = require("playwright")
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } })
  const logo = "data:image/webp;base64," + fs.readFileSync(path.join(root, "public/brand/tt-logo.webp")).toString("base64")
  const head = `<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Geist+Mono:wght@500&display=block" rel="stylesheet">
<style>*{margin:0}html,body{width:1920px;height:1080px;background:transparent;overflow:hidden;color:#fbf3e4}
.shade{position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,7,10,.82),transparent 46%)}
.cap{position:absolute;left:120px;bottom:110px;right:120px}
.c{font-family:Fraunces;font-variation-settings:"opsz" 144,"SOFT" 30,"WONK" 1;font-weight:720;font-size:112px;line-height:.95;letter-spacing:-.035em;text-shadow:0 8px 40px rgba(0,0,0,.6)}
.s{margin-top:22px;font-family:Fraunces;font-style:italic;font-weight:400;font-size:46px;color:${t.accent}}
.end{position:absolute;inset:0;display:grid;place-items:center;text-align:center;background:#08070a}
.t{font-family:Fraunces;font-variation-settings:"opsz" 144,"SOFT" 30,"WONK" 1;font-weight:760;font-size:150px;letter-spacing:-.04em;line-height:.9}
.cta{display:inline-block;margin-top:46px;padding:22px 40px;border:2px solid #e4b15a;font-family:"Geist Mono";font-size:30px;letter-spacing:.2em;text-transform:uppercase;color:#e4b15a}
img{height:150px;margin-top:60px}</style>`
  const shots = []
  for (const [i, beat] of t.beats.entries()) {
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8">${head}</head><body><div class="shade"></div><div class="cap"><p class="c">${beat.caption}</p><p class="s">${beat.sub}</p></div></body></html>`, { waitUntil: "networkidle" })
    await p.evaluate(() => document.fonts.ready)
    const f = path.join(dir, `cap${i}.png`)
    await p.screenshot({ path: f, omitBackground: true })
    shots.push(f)
  }
  await p.setContent(`<!doctype html><html><head><meta charset="utf-8">${head}</head><body><div class="end"><div><p class="t">${t.title}</p><p class="cta">${t.cta}</p><br><img src="${logo}"></div></div></body></html>`, { waitUntil: "networkidle" })
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: path.join(dir, "end.png") })
  await b.close()
  return shots
}

async function make(id) {
  const t = teasers[id]
  if (!fs.existsSync(t.src)) return console.log(`skip ${id}: no source at ${t.src}`)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `teaser-${id}-`))
  const caps = await renderCards(t, dir)
  const autos = t.beats.filter((b) => b.auto).map((b) => b.auto)
  const windows = autos.length ? pickWindows(t.src, autos) : []
  const segs = []
  for (const [i, beat] of t.beats.entries()) {
    const seg = path.join(dir, `seg${i}.mp4`)
    if (beat.image) {
      const n = Math.round(beat.dur * FPS)
      // One input frame: zoompan turns it into exactly n frames (looping the input would repeat the whole zoom per frame).
      mid(["-i", beat.image, "-filter_complex", `[0]scale=7680:4320:force_original_aspect_ratio=increase:flags=lanczos,crop=7680:4320,zoompan=z='1.0+0.06*on/${n}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=${n}:s=1920x1080:fps=${FPS},setsar=1`], `${seg}.raw.mp4`)
    } else {
      const w = beat.auto ? windows.shift() : { s: beat.start, len: beat.dur }
      mid(["-ss", String(w.s), "-t", String(w.len), "-i", t.src, "-vf", cover], `${seg}.raw.mp4`)
    }
    const d = dur(`${seg}.raw.mp4`)
    mid(["-i", `${seg}.raw.mp4`, "-loop", "1", "-i", caps[i], "-filter_complex", `[1]format=rgba,fade=in:st=0.15:d=0.35:alpha=1[c];[0][c]overlay=shortest=1`, "-t", String(d)], seg)
    segs.push(seg)
  }
  const end = path.join(dir, "end.mp4")
  mid(["-loop", "1", "-t", "3.2", "-i", path.join(dir, "end.png"), "-vf", "fps=30,format=yuv420p"], end)
  segs.push(end)

  // Hard cuts between gameplay beats keep the pace; a dip to black before the title.
  const inputs = segs.flatMap((s) => ["-i", s])
  let fc = ""
  let prev = "0:v"
  let off = 0
  segs.forEach((s, i) => {
    if (i === 0) {
      off = dur(s)
      return
    }
    const x = i === segs.length - 1 ? 0.6 : 0.12
    off -= x
    fc += `[${prev}][${i}:v]xfade=transition=${i === segs.length - 1 ? "fadeblack" : "fade"}:duration=${x}:offset=${off.toFixed(3)}[x${i}];`
    prev = `x${i}`
    off += dur(s)
  })
  const master = path.join(dir, "teaser.mp4")
  mid([...inputs, "-filter_complex", `${fc}[${prev}]fade=in:d=0.25,fade=out:st=${(off - 0.6).toFixed(2)}:d=0.6[v]`, "-map", "[v]"], master)
  const base = path.join(film, `${id}-teaser`)
  ff(["-i", master, "-c:v", "libsvtav1", "-preset", "5", "-crf", "36", "-g", "240", "-pix_fmt", "yuv420p10le", "-movflags", "+faststart", `${base}.av1.mp4`])
  ff(["-i", master, "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${base}.mp4`])
  // Poster: gameplay from the first beat before its caption, so it never collides with the player's own title.
  const first = `${segs[0]}.raw.mp4`
  ff(["-ss", String((dur(first) * 0.55).toFixed(2)), "-i", first, "-frames:v", "1", "-c:v", "libwebp", "-quality", "78", `${base}.webp`])
  console.log(`${id}: ${off.toFixed(1)}s`)
}

;(async () => {
  const only = process.argv.slice(2)
  for (const id of Object.keys(teasers)) if (!only.length || only.includes(id)) await make(id)
})()
