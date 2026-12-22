// Films Överlev from a copy of its single file, served on :8713, with one line added at the end of
// the script that exposes the running game as window.__o. A bot plays through the real keys.
// Usage: node scripts/capture/overlev.cjs <outDir> [scene ...]
const { studio } = require("./studio.cjs")
const [out, ...only] = process.argv.slice(2)

const save = {
  v: 4, gold: 2480, scrap: 940, best: 48200, bestTime: 612, runs: 14, kills: 5120, profileXp: 900, rank: 4, campSeen: 1, eliteKills: 60, storyBeat: 3,
  nodes: {}, bldLvl: { SMEDJA: 2, RADIO: 2, RUNSTEN: 2, VERKSTAD: 3, SPEGEL: 1, BAR: 1, "TÄLT": 1, MIRAKEL: 1 },
}

/** One decision a frame: circle the swarm, keep some air, dash when it closes in. */
function bot(keep) {
  const o = window.__o
  const b = (window.__bot ??= { n: 0, kills: 0, level: 1 })
  b.n++
  const ev = []
  for (let i = b.kills; i < Math.min(o.kills, b.kills + 3); i++) ev.push("kill")
  b.kills = o.kills
  if (o.P.level > b.level) ev.push("level")
  b.level = o.P.level
  if (!window.__chests) o.V6.chests.length = 0
  // Chests and level-ups pause the game: let them be seen, then take what they offer.
  if (o.paused) {
    if ((b.wait = (b.wait ?? 0) + 1) > 34) {
      const go = [...document.querySelectorAll("button, .btn, .card")].find((el) => el.offsetWidth && (/TA ALLT/.test(el.textContent) || el.closest("#luCards")))
      if (go) (go.click(), (b.wait = 0))
    }
    return ev
  }
  if (keep) o.P.hp = Math.max(o.P.hp, o.P.maxhp * 0.55)
  let x = 0
  let y = 0
  o.enemies.each((e) => {
    if (e._dead) return
    const dx = o.P.x - e.x
    const dy = o.P.y - e.y
    const d = Math.hypot(dx, dy) || 1
    if (d < 260) (x += (dx / d) * (260 - d)), (y += (dy / d) * (260 - d))
  })
  x += Math.cos(b.n / 45) * 260
  y += Math.sin(b.n / 45) * 260
  for (const [key, on] of [["w", y < -60], ["s", y > 60], ["a", x < -60], ["d", x > 60]]) o.keys[key] = on ? 1 : 0
  // Aim at whatever is closest and keep the trigger down.
  let near = null
  let best = 1e9
  o.enemies.each((e) => {
    if (e._dead) return
    const d = (e.x - o.P.x) ** 2 + (e.y - o.P.y) ** 2
    if (d < best) (best = d), (near = e)
  })
  if (near) (o.mouse.x = innerWidth / 2 + (near.x - o.P.x)), (o.mouse.y = innerHeight / 2 + (near.y - o.P.y))
  o.mouse.down = !!near
  if (b.n % 75 === 0) window.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }))
  return ev
}

const play = (s) => () => s.p.evaluate(bot, true)
const start = async (s, zone, time, weapons) => {
  await s.p.evaluate(([z, t, w]) => {
    for (const id in __o.NODES) if (!id.startsWith("ock2") || id === "ock2") __o.save.nodes[id] = Math.min(3, __o.NODES[id].max)
    __o.startRun()
    __o.zone(z)
    __o.time(t)
    for (const id of w) __o.addWeapon(id)
    __o.P.xpNeed = 1e7
  }, [zone, time, weapons])
}

const scenes = {
  async fight(s) {
    await start(s, 0, 70, ["hagel", "svard", "blixt"])
    await s.p.evaluate(() => { for (let i = 0; i < 34; i++) __o.spawnEnemy() })
    await s.run(2600, play(s))
    await s.film("fight", 11, async (t, n) => { if (n % 60 === 0) await s.p.evaluate(() => { for (let i = 0; i < 16; i++) __o.spawnEnemy() }); return s.p.evaluate(bot, true) })
  },
  async zone(s) {
    await start(s, 3, 160, ["eld", "blixt", "granat"])
    await s.p.evaluate(() => { for (let i = 0; i < 40; i++) __o.spawnEnemy() })
    await s.run(2400, play(s))
    await s.film("zone", 10, async (t, n) => { if (n % 50 === 0) await s.p.evaluate(() => { for (let i = 0; i < 16; i++) __o.spawnEnemy() }); return s.p.evaluate(bot, true) })
  },
  async king(s) {
    await start(s, 5, 90, ["smg", "svard", "blixt"])
    await s.run(700, play(s))
    await s.p.evaluate(() => { __o.king(); for (let i = 0; i < 18; i++) __o.spawnEnemy() })
    await s.run(1500, play(s))
    await s.film("king", 12, async (t, n) => { if (n % 70 === 0) await s.p.evaluate(() => { for (let i = 0; i < 8; i++) __o.spawnEnemy() }); return s.p.evaluate(bot, true) })
  },
  async levelup(s) {
    await start(s, 1, 60, [])
    await s.p.evaluate(() => { for (let i = 0; i < 24; i++) __o.spawnEnemy() })
    await s.run(1800, play(s))
    await s.p.evaluate(() => __o.showLevelUp())
    await s.film("levelup", 3.6, async (t, n) => { if (n === 78) { await s.p.evaluate(() => document.querySelectorAll("#luCards .card")[1]?.click()); return ["level"] } if (n > 80) return s.p.evaluate(bot, true) })
  },
  async camp(s) {
    await s.p.evaluate(() => __o.enterCamp())
    await s.run(900)
    await s.film("camp", 6, (t, n) => s.p.evaluate((n) => { const k = __o.keys; k.d = n < 70 ? 1 : 0; k.s = n > 40 && n < 90 ? 1 : 0; k.a = n > 95 && n < 165 ? 1 : 0; k.w = n > 120 && n < 150 ? 1 : 0 }, n))
  },
  // A save some way in: branches lit, runes in their slots, a codex with entries.
  async menus(s) {
    await s.p.evaluate(() => {
      const d = window.__v7.save
      d.gold = 9800
      for (const [id, n] of Object.entries({ valdt: 5, valdt2: 3, valdt2b: 2, valdt3: 1, tek: 5, tek2: 3, tek2b: 2, ock: 4, ock2: 2, ock2b: 1, ock2c: 2, smide: 3, ka1: 2, ka2: 1, ars1: 3, ars2: 1 })) d.nodes[id] = n
      Object.assign(d.codex, { shambler: 812, runner: 460, brute: 131, spitter: 204, skelett: 318, fladdermus: 96, vary: 44, vampyr: 27, boss: 12 })
      d.runes = ["eld", "blod", "vind", "jarn", "skelett", "skelett", "tid", "h2o", "ograd", "eld"]
      d.runeSlots = ["skelett", null, null, null, null, null]
      d.v6.tokens = 12
    })
    const act = {
      tree: (i) => {
        const open = [...document.querySelectorAll("#treeGrid .v8n.open, #treeGrid .v8n.on")].filter((n) => n.getBoundingClientRect().right < innerWidth)
        open[(i * 3) % open.length]?.click()
        document.querySelector("#v6tinfo button, #v6tinfo .btn, #v6tinfo .modbtn")?.click()
      },
      cards: (i) => document.querySelectorAll("#v7draw .v7c, .screen.on .v7c")[i]?.click(),
      codex: () => {},
      runes: () => document.querySelector("#runeInv .rune")?.click(),
    }
    for (const [name, id, every, ev] of [["tree", "treeBtn", 12, "buy"], ["cards", "drawBtn", 14, "card"], ["codex", "codexBtn", 0], ["runes", "runeBtn", 15, "card"]]) {
      await s.p.evaluate((i) => document.getElementById(i).click(), id)
      await s.run(500)
      await s.film(name, 3.2, async (t, n) => {
        if (every && n % every === 8) { await s.p.evaluate(`(${act[name]})(${(n / every) | 0})`); return [ev] }
      })
      await s.p.evaluate(() => [...document.querySelectorAll(".screen.on button")].find((b) => /TILLBAKA/.test(b.textContent))?.click())
      await s.run(400)
    }
  },
}

;(async () => {
  for (const id of only.length ? only : Object.keys(scenes)) {
    const s = await studio("http://localhost:8713/", out, {
      width: 960, height: 540, deviceScaleFactor: 2,
      css: "*,*::before,*::after{backdrop-filter:none!important} #toasts,#mute,#pauseBtn{display:none!important}",
      init: { fn: (d) => localStorage.setItem("overlev.save.v1", JSON.stringify(d)), arg: save },
    })
    await s.run(1500, null, 100)
    await s.p.evaluate(() => [...document.querySelectorAll("button, .btn, a, div")].filter((b) => b.textContent.trim() === "HOPPA ÖVER").pop()?.click())
    await s.run(900, null, 100)
    await scenes[id](s)
    await s.close()
  }
})()
