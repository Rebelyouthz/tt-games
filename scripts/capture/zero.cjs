// Films Zero Point: Recalled. Needs its dev server (npx vite --port 5182 in the game's repo): the
// development build exposes __sim, __progression and __visit. A bot plays with real keys and mouse.
// Usage: node scripts/capture/zero.cjs <outDir> [scene ...]
const { studio } = require("./studio.cjs")
const [out, ...only] = process.argv.slice(2)
const W = 1600
const H = 900

const item = (id, kind, level, rarity, tier, mods = {}) => ({ id, kind, level, rarity, tier, mods })
const profile = {
  version: 1, revision: 1, writer: "film", unlockedStage: 3, veteranControls: true, coins: 240, echoes: 18, signals: 9,
  resources: { wood: 80, stone: 80, ore: 60, scrap: 60, essence: 40 },
  buildings: { hearth: 3, home: 4, forge: 4, shop: 3, questboard: 3, stash: 3, hatchery: 3, ripperdoc: 4, observatory: 4 },
  workshop: { chapter: 9, visited: ["hearth", "home", "forge", "shop", "questboard", "stash", "hatchery", "ripperdoc", "observatory"], crafted: ["shotgun", "rifle"] },
  hero: {
    level: 24, xp: 42000, rarity: "Epic", attributePoints: 3, skillPoints: 9,
    attributes: { vitality: 12, agility: 8, reach: 8, haste: 10, grit: 8, luck: 6, resonance: 8 },
    skills: ["keen", "reachblade", "finisher", "dash", "afterimage", "block", "counter", "gather", "quick", "surge", "pulse", "aurora", "fourth", "crosscut", "spin", "critical", "slide", "forester"],
    implants: ["hydraulic-legs", "infrared-optics"],
  },
  clinic: { wire: 6, cores: 4, ranks: { "hydraulic-legs": 2, "infrared-optics": 2 } },
  inventory: {
    items: [item("i1", "katana", 9, "Epic", 3), item("i2", "shotgun", 8, "Legendary", 3), item("i3", "rifle", 5, "Rare", 2), item("i4", "armor", 5, "Epic", 2), item("i5", "boots", 4, "Rare", 1), item("i6", "trousers", 4, "Rare", 1), item("i7", "ember-rune", 1, "Rare", 1), item("i8", "storm", 4, "Epic", 1), item("i9", "sun", 4, "Rare", 1)],
    equipped: { melee: "i1", ranged: "i2", armor: "i4", boots: "i5", trousers: "i6" },
  },
  pets: [{ id: "p1", species: "sparkwing", stage: "adult", assignment: "expedition" }],
  memories: ["wake", "radio", "blade", "capsule", "flash", "home", "salisbury-entry", "chapter-1-entry"],
  blueprints: ["pistol", "shotgun", "rifle", "storm", "sun", "launcher"],
  stats: { deaths: 21, extractions: 4, victories: 2 }, nextId: 40,
}
const settings = { graphics: "high", sound: true, firstSignal: true, firstHome: true, narrator: false, blood: 1, shake: true }

function bot(o) {
  const sim = window.__sim()
  if (!sim) return ["none"]
  const b = (window.__bot ??= { down: {}, i: 0, ev: [] })
  if (b.sim !== sim) {
    b.sim = sim
    const step = sim.step.bind(sim)
    sim.step = (input) => {
      step(input)
      for (const e of sim.events) if (["kill", "explosion", "parry", "special", "charge", "surge"].includes(e.type)) b.ev.push(e.type)
    }
  }
  b.i++
  const hold = (code, on) => {
    if (!!b.down[code] === on) return
    b.down[code] = on
    const key = code === "Space" ? " " : code.slice(3).toLowerCase()
    window.dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { code, key, bubbles: true }))
  }
  const ev = b.ev.splice(0)
  const p = sim.player
  if (o.keep) p.health = Math.max(p.health, p.maxHealth * 0.6)
  if (sim.status === "cards") {
    ev.push("cards")
    return ev
  }
  let near = Infinity, ex = 0, ey = 1, crowd = 0
  for (const e of sim.enemies) {
    if (!e.active) continue
    const x = e.x - p.x, y = e.y - p.y, d = Math.hypot(x, y) - (e.kind === "boss" ? 2 : 0)
    if (d < 4) crowd++
    if (d < near) (near = d), (ex = x), (ey = y)
  }
  const a = Math.atan2(ey, ex)
  // Circle the crowd: close in when far away, slide sideways when near.
  const keep = o.range ?? 2.6
  const dir = near > keep + 1 ? a : near < keep * 0.6 ? a + 2.4 : a + 1.5 * (Math.sin(b.i / 70) > 0 ? 1 : -1)
  const mx = Math.cos(dir), my = Math.sin(dir)
  hold("KeyD", mx > 0.38)
  hold("KeyA", mx < -0.38)
  hold("KeyS", my > 0.38)
  hold("KeyW", my < -0.38)
  hold("Space", b.i % (o.dash ?? 75) < 2 && crowd > 2)
  hold("KeyF", b.i % 60 < 2)
  if (o.swap) hold("Digit1", b.i % o.swap < 2)
  return { ev, aim: [Math.cos(a), Math.sin(a)] }
}

const drive = (s, o = {}) => async () => {
  const r = await s.p.evaluate(bot, { keep: true, ...o })
  if (r.aim) await s.p.mouse.move(W / 2 + r.aim[0] * 260, H / 2 + r.aim[1] * 220)
  return r.ev ?? r
}
/** Take the first card (and the first way to refine it) as soon as a level-up opens. */
const takeCard = async (s, wait = 0) => {
  for (let n = 0; n < 12; n++) {
    if (n === 0 && wait) await s.run(wait)
    const left = await s.p.evaluate(() => {
      const r = document.querySelector("dialog.refine[open] button:not([value=back])")
      const c = document.querySelector("[data-card]")
      ;(r ?? c)?.click()
      return __sim()?.status === "cards" || !!r
    })
    await s.run(500)
    if (!left) return
  }
}

async function deploy(s, stage) {
  await s.p.evaluate((n) => { document.querySelector(`[data-stage="${n}"]`)?.click() }, stage)
  await s.run(300)
  await s.p.evaluate(() => document.querySelector('[data-action="start"]').click())
  await s.run(1600)
  for (let i = 0; i < 8; i++) {
    const more = await s.p.evaluate(() => { const b = document.querySelector('[data-action="story-next"], .modal [data-action="close"]'); if (b && b.offsetParent) { b.click(); return true } return false })
    if (!more) break
    await s.run(350)
  }
  await s.p.mouse.move(W / 2 + 200, H / 2)
  await s.p.mouse.down()
}

async function fight(s, name, stage, seconds, o = {}) {
  await deploy(s, stage)
  await s.p.evaluate((o) => {
    const sim = __sim()
    if (!sim) return
    // Far enough in that the crowd is thick and the build is awake.
    sim.elapsed = o.at ?? 95
    for (const [id, l] of Object.entries(o.powers ?? { aura: 2, meteor: 2, lightning: 2 })) sim.cardLevels[id] = l
    const ring = (kind, n, r) => { for (let i = 0; i < n; i++) sim.spawnEnemy(kind, r + (i % 3), (i / n) * 6.283) }
    ring("grunt", o.grunts ?? 16, 6)
    ring("brute", o.brutes ?? 2, 8)
    if (o.boss) (sim.bossSpawned = true), sim.spawnEnemy("boss", 6.2)
  }, o)
  const go = drive(s, o)
  await s.run(900, go)
  // The warden speaks first; the trailer does not give away what is said.
  for (let i = 0; i < 6; i++) {
    const said = await s.p.evaluate(() => { const b = document.querySelector('[data-action="story-next"]'); b?.click(); return !!b })
    if (!said) break
    await s.run(400)
  }
  await s.p.mouse.move(W / 2 + 200, H / 2)
  await s.p.mouse.down()
  await s.run(900, go)
  let cards = 0
  await s.film(name, seconds, async (t, n) => {
    const ev = await go()
    if (ev.includes("cards")) {
      // Let a level-up show for a second, then choose and carry on.
      if (++cards % 34 === 30) await s.p.evaluate(() => (document.querySelector("dialog.refine[open] button:not([value=back])") ?? document.querySelector("[data-card]"))?.click())
    } else cards = 0
    if (n % 45 === 20 && !cards) await s.p.evaluate((o) => {
      const sim = __sim()
      const alive = sim.enemies.filter((e) => e.active).length
      for (let i = alive; i < (o.crowd ?? 14); i++) sim.spawnEnemy(i % 5 === 4 ? "shooter" : "grunt", 7 + (i % 3), i * 2.4)
    }, o)
    return ev
  })
  await s.p.mouse.up()
}

const scenes = {
  async menu(s) { await s.film("menu", 3.5) },
  stonehenge: (s) => fight(s, "stonehenge", 1, 20, { range: 1.4 }),
  desert: (s) => fight(s, "desert", 2, 16, { range: 3.4, swap: 90 }),
  ice: (s) => fight(s, "ice", 3, 16, { range: 1.6 }),
  boss: (s) => fight(s, "boss", 1, 20, { range: 2, boss: true, at: 300, grunts: 8, crowd: 6 }),
  bossice: (s) => fight(s, "bossice", 3, 14, { range: 2.2, boss: true, at: 300, grunts: 6, crowd: 5 }),
  async levelup(s) {
    await deploy(s, 1)
    const go = drive(s, { range: 1.4 })
    await s.run(1500, go)
    await s.p.mouse.up()
    for (let k = 0; k < 2; k++) {
      await s.p.evaluate(() => { const sim = __sim(); for (let i = 0; i < 400 && sim.status !== "cards"; i++) { sim.xp += 40; sim.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack: false }) } })
      await s.run(300)
      await s.film(`levelup${k}`, 3.6, async (t, n) => {
        if (n === 62) { await s.p.evaluate(() => document.querySelectorAll("[data-card]")[1]?.click()); return ["level"] }
      })
      await takeCard(s)
      await s.run(900, go)
    }
  },
  async camp(s) {
    await s.p.evaluate(() => document.querySelector('[data-action="hideout"]').click())
    await s.run(2500)
    await s.film("camp", 4)
    for (const b of ["forge", "ripperdoc", "stash", "observatory", "questboard"]) {
      await s.p.evaluate((n) => __visit(n), b)
      await s.run(900)
      await s.film(`camp-${b}`, 3)
    }
  },
  async tree(s) {
    await s.p.evaluate(() => document.querySelector('[data-action="hideout"]').click())
    await s.run(1500)
    await s.p.evaluate(() => __visit("home"))
    await s.run(700)
    await s.p.evaluate(() => [...document.querySelectorAll("button")].find((b) => /^\s*skill tree\s*$/i.test(b.textContent) && b.offsetParent)?.click())
    await s.run(600)
    await s.p.evaluate(() => document.querySelector(".star-map[open]") || [...document.querySelectorAll("button")].find((b) => /open|memory weave/i.test(b.textContent) && b.offsetParent)?.click())
    await s.run(900)
    await s.still("tree")
    const box = { x: W / 2, y: H / 2 }
    await s.film("tree", 6, async (t, n) => {
      if (n === 10) { await s.p.mouse.move(box.x + 300, box.y); await s.p.mouse.down() }
      if (n > 10 && n < 100) await s.p.mouse.move(box.x + 300 - n * 6, box.y + Math.sin(n / 20) * 60)
      if (n === 100) await s.p.mouse.up()
      if (n === 112) await s.p.evaluate(() => document.querySelector('[data-zoom=".8"]')?.click())
      if (n === 126) await s.p.evaluate(() => document.querySelector('[data-zoom=".8"]')?.click())
      if (n === 140) return ["buy"]
    })
  },
}

;(async () => {
  for (const id of only.length ? only : Object.keys(scenes)) {
    const s = await studio("http://localhost:5182/", out, {
      width: W, height: H,
      css: "* { cursor: none !important }",
      init: { fn: ([p, o]) => { localStorage.setItem("noll.profile", JSON.stringify(p)); localStorage.setItem("noll.settings", JSON.stringify(o)) }, arg: [profile, settings] },
    })
    await s.run(2500)
    await s.p.evaluate(() => [...document.querySelectorAll("button")].find((b) => /skip intro/i.test(b.textContent))?.click())
    await s.run(2500)
    try {
      await scenes[id](s)
    } catch (e) {
      console.log(id, "failed:", e.message.slice(0, 300))
    }
    await s.still(`end-${id}`)
    await s.close()
  }
})()
