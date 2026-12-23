// Films Abyssal Slime. Needs its dev server (npx vite --port 5181 in the game's repo), because the
// development build exposes the running game as window.__abyss. A bot plays the dives.
// Usage: node scripts/capture/slime.cjs <outDir> [scene ...]
const { studio } = require("./studio.cjs")
const [out, ...only] = process.argv.slice(2)

const save = {
  version: 5, runsPlayed: 38, bestDepth: 1764, bestScore: 48210, maxCombo: 47, gold: 1840, coreShards: 960, victories: 1, difficulty: "very_hard", highestBossCleared: 3,
  selectedClass: "vex01", unlockedClasses: ["vex01", "obsidian", "volt9"],
  metaLevels: { meta_stompdash: 3, meta_jump: 4, meta_air: 4, meta_weapon: 5, meta_hp: 6, meta_lives: 2, meta_magnet: 3, meta_chrome: 2, meta_gold: 3 },
  settlement: { clinic: 3, forge: 3, genelab: 2, pods: 2, mast: 3, refinery: 2, vault: 2 },
  tutorialsSeen: [], settings: { soundOn: true, tutorialEnabled: false },
}

/** Runs in the page: one decision a frame, through the same keys and mouse a player uses. */
function bot({ keep }) {
  const { sim, rpg, input } = window.__abyss
  const p = sim.player
  const b = (window.__bot ??= { down: {}, n: 0, kills: 0, level: 1, hp: 0, chests: 0, side: 1 })
  b.n++
  const hold = (code, on) => {
    if (!!b.down[code] === on) return
    b.down[code] = on
    window.dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { code, bubbles: true }))
  }
  const tap = (code) => (hold(code, true), (b.release = code))
  if (b.release) (hold(b.release, false), (b.release = null))
  const ev = []
  if (sim.kills > b.kills) ev.push("kill")
  if (sim.activeBoss && sim.activeBoss.hp < (b.boss ?? 0)) ev.push("hit")
  b.boss = sim.activeBoss?.hp ?? 0
  b.kills = sim.kills
  // Chests and rewards open a card over the dive: let it show for a moment, then go on.
  if (sim.mode !== "playing") {
    if ((b.wait = (b.wait ?? 0) + 1) % 34 === 0) tap("Enter")
    return ev
  }
  b.wait = 0
  if (keep) (rpg.hp = Math.max(rpg.hp, rpg.maxHp * 0.62), (rpg.plasma = Math.max(rpg.plasma, 60)))

  const foes = sim.enemies.filter((e) => !e.dead && e.y > -20 && e.y < 860)
  const boss = sim.activeBoss
  const below = foes.filter((e) => e.y > p.y + 10 && e.y < p.y + 520).sort((a, c) => a.y - p.y + Math.abs(a.x - p.x) * 0.6 - (c.y - p.y + Math.abs(c.x - p.x) * 0.6))[0]
  const near = boss ?? foes.sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y))[0]
  let goal = p.x
  if (boss) goal = boss.x + Math.sin(b.n / 22) * 230
  else if (p.onGround && p.groundPlat) {
    // Walk off the edge that is closest to the next enemy, or to the middle of the shaft.
    const g = p.groundPlat
    const want = below ? below.x : 600 + Math.sin(b.n / 60) * 380
    const l = g.x - 46
    const r = g.x + g.w + 46
    goal = r > 1110 || (l > 90 && Math.abs(l - want) < Math.abs(r - want)) ? l : r
  } else if (below) goal = below.x
  else goal = 600 + Math.sin(b.n / 40) * 300
  hold("KeyA", goal < p.x - 12)
  hold("KeyD", goal > p.x + 12)
  if (near) {
    input.mouseActive = true
    input.hasManualAim = true
    input.mouseCanvasX = near.x
    input.mouseCanvasY = near.y
    input.mouseDownLeft = Math.hypot(near.x - p.x, near.y - p.y) < 620
  } else input.mouseDownLeft = false
  if (!b.release) {
    if (p.onGround && ((boss && b.n % 26 === 0) || (!boss && b.n % 44 === 0))) tap("Space")
    else if (!p.onGround && b.n % 58 === 0) tap("ShiftLeft")
    else if (!p.onGround && below && Math.abs(below.x - p.x) < 60 && below.y - p.y > 150 && b.n % 9 === 0) tap("KeyX")
    else if (!p.onGround && b.n % 97 === 0) tap("KeyQ")
    else if (b.n % 31 === 0) tap("KeyE")
  }
  return ev
}

const scenes = {
  async title(s) {
    await s.film("title", 4)
    await s.p.evaluate(() => __abyss.ui.startRun(false))
    await s.film("plunge", 4.5, () => s.p.evaluate(bot, { keep: true }))
  },
  dive: (s) => dive(s, "dive", 20, 26),
  frost: (s) => dive(s, "frost", 420, 18, 1),
  magma: (s) => dive(s, "magma", 1400, 18, 3),
  crystal: (s) => dive(s, "crystal", 2000, 16, 4),
  boss: (s) => dive(s, "boss", 338, 24, 0, true),
  bossmagma: (s) => dive(s, "bossmagma", 1938, 20, 3, true),
  async levelup(s) {
    await s.p.evaluate(() => __abyss.ui.startRun(false))
    await s.run(2600, () => s.p.evaluate(bot, { keep: true }))
    for (const [i, lvl] of [4, 9].entries()) {
      await s.p.evaluate((l) => { __abyss.rpg.level = l; __abyss.ui.enqueueRunScreen({ kind: "levelup", level: l }) }, lvl)
      await s.film(`levelup${i}`, 3.4, async (t, n) => {
        if (n === 26 || n === 50) await s.p.keyboard.press("ArrowRight")
        if (n === 74) { await s.p.keyboard.press("Enter"); return ["level"] }
      })
      await s.run(1500, () => s.p.evaluate(bot, { keep: true }))
    }
  },
  async lab(s) {
    for (const tab of ["meta", "armory", "ripper", "classes", "base", "story"]) {
      await s.p.evaluate((t) => __abyss.ui.openLab(t), tab)
      await s.run(900)
      await s.film(`lab-${tab}`, 3.4, async (t, n) => {
        if (n % 22 === 18) { await s.p.keyboard.press(n % 44 === 18 ? "ArrowDown" : "ArrowRight"); return ["move"] }
        if (n === 72 && tab === "meta") { await s.p.keyboard.press("Enter"); return ["buy"] }
      })
    }
  },
}

async function dive(s, name, depth, seconds, boss = 0, keepBoss = false) {
  await s.p.evaluate(() => __abyss.ui.startRun(false))
  await s.run(1900)
  await s.p.evaluate(([d, b, k]) => {
    const { sim, rpg } = __abyss
    if (d > 30) { sim.depth = d; sim.nextBossRosterIdx = k ? b : 6; sim.nextEndlessBossDepth = 99999; sim.nextCheckpointDepth = d + 900 }
    else sim.nextCheckpointDepth = 900
    for (const id of ["b1", "b2", "a1", "a2", "c1"]) rpg.unlockedSkills.add(id)
    rpg.xpNext = 1e6
  }, [depth, boss, keepBoss])
  await s.run(keepBoss ? 400 : depth > 30 ? 5200 : 600, () => s.p.evaluate(bot, { keep: true }))
  await s.film(name, seconds, () => s.p.evaluate(bot, { keep: true }))
}

;(async () => {
  for (const id of only.length ? only : Object.keys(scenes)) {
    const s = await studio("http://localhost:5181/", out, {
      css: ".coach, .tutorial, [class*=coach] { display: none !important } * { cursor: none !important }",
      init: { fn: (d) => localStorage.setItem("abyssal_slime_roguelite_v5", JSON.stringify(d)), arg: save },
    })
    await s.run(3600)
    await scenes[id](s)
    await s.close()
  }
})()
