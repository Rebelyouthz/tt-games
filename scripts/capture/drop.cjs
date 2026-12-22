// Films the Waterdrop Survivor web builds: the public Pixi build of October 2026, and the 3D
// sandbox of May 2026 served from a checkout of that commit on :8714.
// Usage: node scripts/capture/drop.cjs <outDir> [scene ...]
const { studio } = require("./studio.cjs")
const [out, ...only] = process.argv.slice(2)
const PIXI = "https://rebelyouthz.github.io/waterdroppixi-2026-10-02/"
const css = "*, *::before, *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; } .toast-host { display: none !important; }"

/** One decision a frame, through the game's own keyboard and mouse state. */
function bot() {
  const g = window.__game
  if (!g || !g.player) return []
  const b = (window.__bot ??= { n: 0, kills: 0, level: g.run.level })
  b.n++
  const ev = []
  const kills = g.run.kills
  for (let i = b.kills; i < Math.min(kills, b.kills + 3); i++) ev.push("kill")
  b.kills = kills
  const p = g.player
  if (p.maxHp) p.hp = Math.max(p.hp, p.maxHp * 0.6)
  const foes = g.enemies.active.filter((e) => e.alive)
  let x = Math.cos(b.n / 50) * 220
  let y = Math.sin(b.n / 50) * 220
  let near = null
  let best = 1e12
  for (const e of foes) {
    const dx = p.x - e.x
    const dy = p.y - e.y
    const d = Math.hypot(dx, dy) || 1
    if (d < best) (best = d), (near = e)
    if (d < 170) (x += (dx / d) * (170 - d) * 2), (y += (dy / d) * (170 - d) * 2)
  }
  const k = g.input.keys
  k.w = y < -50
  k.s = y > 50
  k.a = x < -50
  k.d = x > 50
  if (near) {
    const zoom = g.viewZoom()
    g.input.mx = (near.x - g.cam.x) / zoom
    g.input.my = (near.y - g.cam.y) / zoom
    g.input._dev = "mouse"
    g.input.shooting = true
  }
  if (b.n % 80 === 0 && g.tryDash) g.tryDash(Math.sign(x), Math.sign(y), 1)
  return ev
}

/** Make a drop, then give it a long career, so camp, tree and talents have something in them. */
const enter = async (s) => {
  await s.run(3000, null, 50)
  await s.p.getByText("Emberkin").first().click()
  await s.p.fill("input", "TT")
  await s.p.getByText("BEGIN JOURNEY", { exact: false }).first().click()
  await s.run(1500, null, 50)
  await s.p.evaluate(() => {
    const k = "wds.save.v1"
    const d = JSON.parse(localStorage.getItem(k))
    const daily = { ...d.daily, lastClaim: new Date().toISOString().slice(0, 10) }
    Object.assign(d, { introSeen: true, tutorialDone: true, gold: 18400, gems: 320, sp: 24, talentPoints: 16, comboPoints: 6, runsCompleted: 41, bestRunTime: 1260, totalKills: 9300, bestLevel: 31, stationRepaired: true, daily })
    d.profile = { ...d.profile, level: 22 }
    d.mapProgress = { orbit_find: true, pond_1: true, pond_2: true, pond_3: true }
    localStorage.setItem(k, JSON.stringify(d))
  })
  await s.p.reload({ waitUntil: "load" })
  await s.p.addStyleTag({ content: css })
  await s.run(2500, null, 50)
}
const close = (s) => s.p.evaluate(() => {
  const b = [...document.querySelectorAll(".modal-overlay button, .reward-overlay button, [data-testid=camp-briefing-skip]")].find((x) => x.offsetWidth && /continue|skip|close|collect|claim|look around|✕|×/i.test(x.textContent))
  b?.click()
  return b?.textContent
})
const run = async (s, weapons) => {
  await enter(s)
  await s.p.getByTestId("welcome-fight").click()
  await s.run(2500, null, 50)
  await s.p.waitForFunction(() => window.__game?.run, null, { timeout: 20000 })
  await s.run(1500)
  await s.p.evaluate((w) => {
    const g = window.__game
    for (const id of w) if (!g.run.ownedWeapons.includes(id)) g.run.ownedWeapons.push(id)
    for (const id of g.run.ownedWeapons) g.run.weaponLvls[id] = 4
    g.run.xpToNext = 1e7
  }, weapons)
}
const wave = (s, ids, n) => s.p.evaluate(([ids, n]) => { for (let i = 0; i < n; i++) window.__game.spawnEnemy(ids[i % ids.length]) }, [ids, n])
const calm = (s) => s.p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.offsetWidth && /^(SKIP|CONTINUE|▸ CONTINUE|OK)/i.test(x.textContent.trim())); b?.click() })

const scenes = {
  async forms(s) {
    await s.run(3200, null, 50)
    const names = ["Emberkin", "Voidwalker", "Runebearer", "Eye-bound", "Spectre", "Pure Drop"]
    await s.film("forms", 4, async (t, n) => {
      if (n % 18 === 10 && names[(n / 18) | 0]) { await s.p.getByText(names[(n / 18) | 0]).first().click(); return ["move"] }
    })
  },
  async fight(s) {
    await run(s, ["katana"])
    await wave(s, ["slime", "bat", "sludgeling"], 26)
    await s.run(3500, async () => { await calm(s); await s.p.evaluate(bot) })
    await s.film("fight", 12, async (t, n) => { if (n % 60 === 0) await wave(s, ["slime", "bat", "sludgeling", "briner"], 14); return s.p.evaluate(bot) })
  },
  async boss(s) {
    await run(s, ["katana", "bloodscythe"])
    await s.p.evaluate(() => window.__game.spawnBoss("theDredger"))
    await wave(s, ["bat", "slime"], 14)
    await s.run(3000, async () => { await calm(s); await s.p.evaluate(bot) })
    await s.film("boss", 10, async (t, n) => { if (n % 90 === 0) await wave(s, ["bat", "slime"], 8); return s.p.evaluate(bot) })
  },
  async levelup(s) {
    await run(s, [])
    await wave(s, ["slime", "bat"], 18)
    await s.run(1800, async () => { await calm(s); await s.p.evaluate(bot) })
    await s.p.evaluate(() => { window.__game.levelUpQueue = 1 })
    await s.film("levelup", 4, (t, n) => s.p.evaluate((n) => {
      if (n !== 80) return n === 4 ? ["level"] : []
      const c = [...document.querySelectorAll("[data-testid^=card], .lu-card, .levelup-card, [class*=card]")].filter((x) => x.offsetWidth > 90 && x.offsetHeight > 120)
      c[1]?.click()
      return ["card"]
    }, n))
  },
  async camp(s) {
    await enter(s)
    await s.p.getByTestId("welcome-camp").click()
    for (let i = 0; i < 6; i++) { await s.run(700, null, 50); await close(s) }
    await s.film("camp", 3)
    for (const [name, id] of [["skills", "open-skills"], ["talents", "tab-talent"], ["smith", "open-forge"], ["cards", "tab-cards"], ["base", "tab-base"]]) {
      const tab = s.p.getByTestId(id)
      if (!(await tab.count())) { console.log("no tab", id); continue }
      await tab.click({ timeout: 4000 }).catch((e) => console.log(id, e.message.slice(0, 80)))
      await s.run(900, null, 50)
      await s.film(name, 3, async (t, n) => { if (n < 60) await s.p.mouse.move(420 + n * 7, 330 + Math.sin(n / 9) * 90) })
      await s.p.keyboard.press("Escape")
      await s.run(500, null, 50)
      await s.p.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.offsetWidth && /^(✕|×|CLOSE|◂ BACK|◂)/i.test(b.textContent.trim()) && b.dataset.testid !== "camp-back")?.click())
      await s.run(400, null, 50)
    }
  },
}

;(async () => {
  for (const id of only.length ? only : Object.keys(scenes)) {
    const s = await studio(PIXI, out, { width: 1280, height: 720, deviceScaleFactor: 1.5, css })
    await scenes[id](s)
    await s.close()
  }
})()
