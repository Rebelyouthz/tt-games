// Waterdrop Survivor, first build to last. Dates come from commit history,
// the public YouTube channel and the captures in this repo.

export type YouTubeVideo = { id: string; date: string; title: string }

/** Oldest first. Titles are the uploads' own titles. */
export const youtube: YouTubeVideo[] = [
  { id: "Sv_buPPXatY", date: "2026-02-26", title: "Roguelike survivor, my own game: the skill tree and camp building between runs" },
  { id: "aVS6sczirEQ", date: "2026-02-26", title: "Roguelike survivor I'm making. Watch my videos to see more, and play the demo" },
  { id: "nM3beb59NyU", date: "2026-02-26", title: "Waterdrop Survivor early access: the camp, built in HTML, JS and Three.js" },
  { id: "hqvUijnTDAk", date: "2026-02-26", title: "Roguelike survivor in early access with progression. Vampire Survivors vs Hades" },
  { id: "6FvbzC93kVA", date: "2026-02-26", title: "26 February 2026" },
  { id: "UwiUQwtnE6E", date: "2026-03-11", title: "Stats that can be upgraded in the game I'm developing" },
  { id: "AJC27gxeVtI", date: "2026-03-11", title: "WaterDropSurvivor: more work on the game, here are some of the new functions" },
  { id: "uUsBrwSUMpI", date: "2026-03-11", title: "More in-game, how it looked some days ago" },
  { id: "6x80KUlUJhE", date: "2026-03-11", title: "11 March 2026" },
  { id: "dUWKusSwXik", date: "2026-08-10", title: "A roguelike survivor bullet-hell game I'm making" },
]

export const channel = {
  handle: "@Timmie_Tooth",
  url: "https://www.youtube.com/@Timmie_Tooth",
}

export type Shot = { src: string; alt: string }

const phone = (n: number, alt: string): Shot => ({ src: `/media/waterdrop/phone/img_${n}.webp`, alt })

/** February 2026, played on an iPhone in Safari at timmiee.github.io. */
export const phoneAlpha: Shot[] = [
  phone(1059, "Forest wave at night: HP and EXP bars, the quest tracker and a mini-map"),
  phone(1060, "Unlock Dash in the skill tree: the first quest prompt"),
  phone(1061, "A glowing ring marks the next objective beside a dark tower"),
  phone(1068, "Perk unlock: Lucky, Vampire, Juggernaut, Torrent Power, Hardened Shell, Dash Mastery"),
  phone(1069, "Daylight forest, wave 33, the kill counter climbing"),
  phone(1070, "A windmill and a fenced garden in the low-poly forest"),
  phone(1071, "Standing stones: the arena the later builds keep returning to"),
  phone(1072, "Mission report: three kills confirmed"),
  phone(1073, "Account level up: a training point for the camp"),
  phone(1074, "Camp screen: account level, start run, camp buildings"),
  phone(1075, "Main building: claim the completed quest and start a new run"),
  phone(1076, "Quest complete: the skill tree is unlocked at camp"),
  phone(1082, "Treasure found: a rare cigar, +1 to all combat stats"),
  phone(1084, "Quest complete: equip the cigar from your inventory"),
  phone(1085, "The armory: equipping gear for attack speed and precision"),
  phone(1086, "Current gear bonuses, and a Superior Axe in the weapon slot"),
  phone(1091, "The loading screen: the mascot, a cigar and a revolver on Mayan stones"),
]

export type Era = {
  id: string
  anchor: string
  when: string
  span: string
  title: string
  engine: string
  repos: { name: string; commits?: number; note?: string; url?: string }[]
  body: string[]
  /** Edition this era belongs to in the catalog (for wishlist and alpha). */
  edition?: string
  version?: string
  highlight?: string
}

export const eras: Era[] = [
  {
    id: "alpha",
    anchor: "phone-alpha",
    when: "2026-02-26",
    span: "Feb → Mar 2026",
    title: "A drop in a phone browser",
    engine: "Three.js · HTML · JavaScript",
    version: "v0.001 → v0.390",
    repos: [{ name: "WaterDropSurvivor-Webbsite", commits: 27, note: "GitHub Pages, played on an iPhone" }],
    highlight: "The first public build: a low-poly forest, waves at night, a camp between runs and a skill tree.",
    body: [
      "It starts as a web page. A blue drop in a low-poly forest, HP and EXP bars in the corner, a mini-map and a quest tracker. The build number on the first page is v0.001. A month later it says v0.390.",
      "The loop that every later version keeps is already here: run, die, come back to camp, spend what you earned, run again. Perks come in sixes. A cigar is a rare drop. The mascot on the loading screen has a revolver and a temper.",
      "Ten videos went up on the channel while this build was live. They are the oldest record of the game.",
    ],
  },
  {
    id: "sandbox",
    anchor: "sandbox",
    when: "2026-04-06",
    span: "Apr → Jun 2026",
    title: "Sandbox 2.0: the drop learns 3D",
    engine: "Three.js · global scripts",
    version: "0.810 alpha",
    edition: "sandbox",
    repos: [{ name: "RasmusVersion", commits: 424, url: "https://github.com/Rebelyouthz/RasmusVersion" }],
    highlight: "424 commits in eleven weeks. The biggest single push in the series.",
    body: [
      "The prototype becomes a world. A sentient waterdrop in an alien-contaminated lake, trying to get back to the collective. A 3D camp, a crash site, an obelisk, and an AI called A.I.D.A. who talks to you between runs.",
      "Sandbox 2.0 is the live file. The repo calls itself 0.810 alpha by the last push on 24 June 2026.",
    ],
  },
  {
    id: "turn2d",
    anchor: "the-2d-turn",
    when: "2026-06-11",
    span: "Jun 2026",
    title: "The 2D turn",
    engine: "React · Canvas",
    repos: [
      { name: "Emegent-waterdrop-2d", commits: 75 },
      { name: "wd2d" },
      { name: "Small-watersrop-survivor", note: "A zip of the same frontend and backend" },
      { name: "WaterdropSurvivorEmergent", note: "A readme, no game" },
      { name: "ws", note: "Empty" },
    ],
    highlight: "Same game, flattened. Faster to iterate, easier to read on a phone.",
    body: [
      "In June the 3D build is put down and the game is rebuilt flat, on a canvas, in React. Several repositories open in the same week. Some are real passes, some are a zip, one is a readme and one is empty. That is what trying looks like.",
    ],
  },
  {
    id: "wd2d2",
    anchor: "wd2d2",
    when: "2026-06-26",
    span: "Jun → Jul 2026",
    title: "wd2d2: the canvas game grows up",
    engine: "React · Canvas",
    repos: [{ name: "wd2d2" }, { name: "wd2d2New", commits: 59 }],
    body: [
      "The canvas line gets its own name and a rewrite. Weapons, enemy types and bosses move into data files. The camp becomes a menu you want to come back to.",
    ],
  },
  {
    id: "v4",
    anchor: "v4-blueprint",
    when: "2026-07-06",
    span: "6 Jul 2026",
    title: "V4: the one that should finish",
    engine: "Godot 4 · GDScript",
    edition: "v4",
    repos: [{ name: "waterdrop-survivor-v4", note: "Private" }],
    highlight: "Thirteen phases, from tooling to ship prep. A real ending is the ship-blocker.",
    body: [
      "A blueprint for a native PC version. It names the problem honestly: none of the earlier prototypes reached an ending. V4 is built around that. Weighted movement, a stat engine with 95+ stats, a camp of twelve buildings, ten bosses, and a campaign that must be completable start to finish.",
      "The scaffold is in: event bus, object pools, spatial hash and the stat system. Phase 1, the player controller, is next.",
    ],
  },
  {
    id: "pixi",
    anchor: "pixi",
    when: "2026-08-02",
    span: "Jun → Aug 2026",
    title: "Pixi: the renderer swap",
    engine: "React · PixiJS (WebGL)",
    repos: [{ name: "wd2d2Pixi", commits: 83 }],
    highlight: "The canvas game moves to WebGL. Same rules, far more on screen.",
    body: [
      "The canvas renderer is replaced with PixiJS. More enemies, more particles, the same game underneath. On 10 August a new gameplay video goes up: a roguelike survivor bullet-hell.",
      "On 18 August a copy of this build is saved as the Space edition. On 23 August the story gets its own bible.",
    ],
  },
  {
    id: "september",
    anchor: "september",
    when: "2026-09-18",
    span: "Sep 2026",
    title: "September snapshot",
    engine: "React · PixiJS",
    repos: [{ name: "waterdroppixi-september", note: "Snapshot archive" }],
    body: ["A frozen copy of the Pixi game, kept as an archive while modes like The Drain are tried out."],
  },
  {
    id: "core",
    anchor: "choose-your-form",
    when: "2026-10-02",
    span: "Aug → Oct 2026",
    title: "Choose your form",
    engine: "React · PixiJS",
    edition: "core",
    repos: [{ name: "waterdroppixi-2026-10-02", commits: 139, url: "https://github.com/Rebelyouthz/waterdroppixi-2026-10-02" }],
    highlight: "Six forms. A.I.D.A. awakens. The first weapon is a rib snapped off the station.",
    body: [
      "The public canvas build. The menu asks you to choose a form: Pure Drop, Emberkin, Voidwalker, Runebearer, Eye-bound or Spectre. Six weapons, seven enemies, two bosses, a camp and a skill tree, all as data.",
    ],
  },
  {
    id: "remnant",
    anchor: "remnant",
    when: "2026-11-11",
    span: "Nov 2026",
    title: "Remnant",
    engine: "Base44 · browser",
    edition: "remnant",
    repos: [{ name: "Remnant", note: "Played in the browser" }],
    highlight: "The lake remembers what you were. The stones remember what you will become.",
    body: [
      "The newest edition. Rain, a green-lit camp between runs, and Chapter 2: Echoes of the Crash, survive eight waves near the crash debris.",
      "A.I.D.A. asks for timber and stone. Through the gate you chop and mine and carry it back. A raised rune tree pays out skill points.",
    ],
  },
]

export const stats = [
  { value: "800+", label: "commits" },
  { value: "9", label: "months" },
  { value: "5", label: "stacks" },
  { value: "10", label: "videos" },
]
