import type { Genes, Stage, Stats } from "@/lib/types"

export type Status = "playable" | "building" | "named" | "private"

export type Entry = {
  id: string
  title: string
  kicker: string
  genre: string
  engine: string
  language: string
  method: string
  status: Status
  statusLabel: string
  updated: string | null
  accent: string
  texture: "crt" | "stripe" | "liquid" | "stars" | "ash" | "iron" | "lake"
  series: "waterdrop" | null
  /** Chapter numeral on the shelf. */
  chapter?: string
  tagline: string
  summary: string
  standout: string
  focus: { label: string; value: number }[]
  facts: { label: string; value: string }[]
  repo: string | null
  logo?: string
  still?: string
  stills?: string[]
  /** Base path of a seamless muted loop: `${loop}.av1.mp4`, `${loop}.mp4`, `${loop}.webp`. */
  loop?: string
  story?: string[]
}

export const entries: Entry[] = [
  {
    id: "unremembered",
    title: "Unremembered",
    chapter: "I",
    kicker: "Memories of the Forgotten",
    genre: "Open-world hack and slash",
    engine: "Godot 4.7",
    language: "GDScript",
    method: "Detailed pixel 2.5D, story-driven ARPG",
    status: "private",
    statusLabel: "Private build",
    updated: "2026-11-04",
    accent: "oklch(0.83 0.045 80)",
    texture: "crt",
    series: null,
    tagline: "A man with no memory. An Order that steals names.",
    summary:
      "Ash washes up on a night shore with no memory, a sword he does not remember owning, and a name that might not be his. In Vael, a name can be taken from you, and so can everything attached to it. Combat is light and heavy cuts, timing and reading the body in front of you. Fox's Mark is light, light, heavy. A level cut at the neck takes the head.",
    standout: "Fox's Mark. Light, light, heavy. The neck comes away.",
    logo: "/media/unremembered-logo.jpg",
    still: "/media/unremembered-title.jpg",
    stills: ["/media/unremembered-combat.jpg", "/media/unremembered-ash-turnaround.jpg"],
    loop: "/media/loops/unremembered",
    story: [
      "Act I, A Place Not on the Map. Ash wants to stop being hunted and find out who he is. With Kettle he builds a home for people the registers have erased: a hidden camp by a forest lake under a waterfall. Ochre, the fighter who stopped teaching, is the first to trust him.",
      "Act II, The Price of Yesterday. Saltmarch sells memories as medicine, as evidence and as luxury. Ash needs three independent proofs, because no single flashback can be trusted. The survivors form the Freedom Fighters and move into Hearthward Hall.",
      "Act III, A Face Borrowed Twice. Contradicting witnesses in the Tepe Sands and the Mirewood. A dinner where the guest without a childhood is the clue. Ash's revolt in the intro starts to look like a late attempt to stop something he helped build.",
      "Act IV, The Bell at Home. A feast in rooms you built, with fish you caught and pets you trained. Then the bell rings. Act V, What We Choose to Keep: the expedition to the White Silence and four endings. Remember, Forget, Become, or the Eighth Time.",
    ],
    focus: [
      { label: "World", value: 78 },
      { label: "Melee", value: 86 },
      { label: "Pixel", value: 90 },
      { label: "Story", value: 70 },
    ],
    facts: [
      { label: "Engine", value: "Godot 4.7, GDScript" },
      { label: "Controls", value: "WASD, left click light, right click heavy" },
      { label: "Fox's Mark", value: "Light, light, heavy, at the neck" },
      { label: "Intro film", value: "Once Upon a Crate, twelve painted panels" },
    ],
    repo: null,
  },
  {
    id: "hnt",
    title: "HnT",
    chapter: "II",
    kicker: "Father and Son",
    genre: "Co-op beat 'em up",
    engine: "Godot 4.7",
    language: "GDScript",
    method: "Pixel art, couch and online co-op",
    status: "playable",
    statusLabel: "Playable build",
    updated: "2026-10-11",
    accent: "oklch(0.72 0.16 52)",
    texture: "stripe",
    series: null,
    tagline: "One night. Fourteen maps. A very personal invoice.",
    summary:
      "A father and his son spend one night collecting evidence. The Basement Clinic billed them for family therapy they never attended, and Mayor Raven holds the eviction and the invoice on the same clipboard. Story films sit between the acts. Bring a second player on the couch or online.",
    standout: "Fourteen maps, films between the acts, and a couch or online second player.",
    still: "/media/hnt-hideout.jpg",
    stills: ["/media/hnt-street.jpg"],
    loop: "/media/loops/hnt",
    story: [
      "The story opens on Raven Wharf, three nights ago. The clinic lights are still on. The Son says they were billed for a session they skipped. The Father says he was networking in the alley, with his feelings. Twelve sessions, nobody sat down, and the couch still charged rent.",
      "The homework is to collect coping evidence and file it in blood. If they file it, the Son keeps his tutoring license and the Father keeps the fridge. Dock Street is still hiring.",
      "Then the Intake Lot, the Fire Escapes, Group Circle, Neon Exchange, the Waiting Room, Rail Bridge, City Hall, Copay Orchard, Sleet Hour, Raven Grid, Ledger Dive and Invoice Pier. The last fight is The Family Plan, on the Processing Floor. The armor comes off first.",
    ],
    focus: [
      { label: "Co-op", value: 92 },
      { label: "Films", value: 84 },
      { label: "Maps", value: 96 },
      { label: "Pixel", value: 80 },
    ],
    facts: [
      { label: "Engine", value: "Godot 4.7, GDScript" },
      { label: "Players", value: "Solo, couch, or host and join" },
      { label: "Maps", value: "Fourteen, Dock Street to the Processing Floor" },
      { label: "Repository", value: "Rebelyouthz/HnT" },
    ],
    repo: "https://github.com/Rebelyouthz/HnT",
  },
  {
    id: "core",
    title: "Waterdrop Survivor",
    chapter: "III",
    kicker: "Choose your form",
    genre: "Roguelike survivor",
    engine: "React and PixiJS",
    language: "JavaScript",
    method: "Browser, WebGL",
    status: "playable",
    statusLabel: "Playable in the browser",
    updated: "2026-10-02",
    accent: "oklch(0.75 0.12 228)",
    texture: "liquid",
    series: "waterdrop",
    tagline: "One drop. Every engine. Still trying to get home.",
    still: "/media/waterdrop-forms.jpg",
    summary:
      "The public canvas build of the series. The menu asks you to choose a form: Pure Drop, Emberkin, Voidwalker, Runebearer, Eye-bound or Spectre. A.I.D.A. awakens. The first weapon is a rib snapped off the station.",
    standout: "Six forms, six weapons, seven enemies, two bosses, a camp and a skill tree.",
    focus: [
      { label: "Weapons", value: 76 },
      { label: "Camp", value: 82 },
      { label: "Browser", value: 94 },
      { label: "Bosses", value: 64 },
    ],
    facts: [
      { label: "Stack", value: "React, PixiJS" },
      { label: "Opens with", value: "Choose your form" },
      { label: "First weapon", value: "A snapped station rib" },
      { label: "Repository", value: "waterdroppixi-2026-10-02" },
    ],
    repo: "https://github.com/Rebelyouthz/waterdroppixi-2026-10-02",
  },
  {
    id: "remnant",
    title: "Remnant",
    kicker: "Waterdrop Survivor",
    genre: "Roguelike survivor",
    engine: "Base44",
    language: "JavaScript",
    method: "Browser",
    status: "playable",
    statusLabel: "Playable in the browser",
    updated: "2026-11-11",
    accent: "oklch(0.8 0.15 150)",
    texture: "ash",
    series: "waterdrop",
    tagline: "The lake remembers what you were.",
    summary:
      "Waterdrop Survivor Remnant. The lake remembers what you were. The stones remember what you will become. Chapter 2 is Echoes of the Crash: survive eight waves near the crash debris.",
    standout: "Rain, a camp between runs, and a resource run back through the gate.",
    still: "/media/remnant-title.jpg",
    stills: ["/media/remnant-fight.jpg", "/media/remnant-camp.jpg"],
    loop: "/media/loops/remnant",
    story: [
      "The title is Waterdrop Survivor Remnant. Under it: the lake remembers what you were, and the stones remember what you will become.",
      "Chapter 2 is Echoes of the Crash. Survive eight waves near the crash debris. Between runs the camp is still there: quest hall, rune tree, and a gate into a resource run.",
      "A.I.D.A. asks for timber and stone. Through the gate, chop and mine, then carry it back. A raised rune tree pays skill points.",
    ],
    focus: [
      { label: "Atmosphere", value: 80 },
      { label: "Camp", value: 72 },
      { label: "Waves", value: 66 },
      { label: "Story", value: 58 },
    ],
    facts: [
      { label: "Title", value: "Waterdrop Survivor Remnant" },
      { label: "Chapter", value: "2, Echoes of the Crash" },
      { label: "Camp", value: "Quest hall, rune tree, resource run" },
      { label: "Where", value: "Browser, Base44" },
    ],
    repo: null,
  },
  {
    id: "v4",
    title: "V4 Native",
    kicker: "Waterdrop Survivor",
    genre: "Survivor ARPG",
    engine: "Godot 4",
    language: "GDScript",
    method: "Native PC",
    status: "building",
    statusLabel: "Scaffold",
    updated: "2026-07-06",
    accent: "oklch(0.8 0.03 75)",
    texture: "iron",
    series: "waterdrop",
    tagline: "The one that has to reach an ending.",
    summary:
      "The Godot build that calls itself the one which should finish. The blueprint wants weighted movement, a camp of twelve, ten bosses and a real ending. In the repo today: the project scaffold, the stat system, and an open phase 1.",
    standout: "Native PC, not another browser pass. The player controller is the next cut.",
    focus: [
      { label: "Native", value: 84 },
      { label: "Combat", value: 46 },
      { label: "Camp", value: 40 },
      { label: "Ending", value: 22 },
    ],
    facts: [
      { label: "Repository", value: "waterdrop-survivor-v4 (private)" },
      { label: "Blueprint", value: "6 Jul 2026" },
      { label: "Phases", value: "0 to 12" },
      { label: "Next", value: "Player controller" },
    ],
    repo: null,
  },
  {
    id: "sandbox",
    title: "Sandbox 2.0",
    kicker: "Waterdrop Survivor",
    genre: "Survivor RPG",
    engine: "Three.js",
    language: "JavaScript",
    method: "Browser, 3D arena and camp",
    status: "playable",
    statusLabel: "0.810 alpha",
    updated: "2026-06-24",
    accent: "oklch(0.8 0.08 190)",
    texture: "lake",
    series: "waterdrop",
    tagline: "A sentient drop in an alien lake.",
    summary:
      "A sentient waterdrop in an alien-contaminated lake, trying to get back to the collective. Sandbox 2.0 is a 3D camp, a crash site, an obelisk, and an AI named A.I.D.A. Its own build, not a copy of the canvas game.",
    standout: "3D camp and arena. Version 0.810 alpha in the repo's own notes.",
    focus: [
      { label: "3D", value: 88 },
      { label: "Camp", value: 74 },
      { label: "Combat", value: 80 },
      { label: "Story", value: 68 },
    ],
    facts: [
      { label: "Repository", value: "RasmusVersion" },
      { label: "Last push", value: "24 Jun 2026" },
      { label: "Stack", value: "Three.js, global scripts" },
      { label: "Commits", value: "424" },
    ],
    repo: "https://github.com/Rebelyouthz/RasmusVersion",
  },
  {
    id: "overlev",
    title: "Överlev",
    chapter: "IV",
    kicker: "TimmieTooth × Instinct",
    genre: "Survivor, on a chessboard",
    engine: "Canvas",
    language: "JavaScript",
    method: "Browser, one HTML file",
    status: "playable",
    statusLabel: "New, December 2026",
    updated: "2026-12-09",
    accent: "oklch(0.86 0.13 92)",
    texture: "stars",
    series: null,
    tagline: "Survive the night. Build the camp. Take the king.",
    summary:
      "The rain never stopped in Kista. Something else started instead. You are a pawn that fell off the board. Rooks hunt in straight lines, knights jump in L-shapes, and the King sits in H2O-Core, still broadcasting. Survive, grow stronger, and take the king.",
    standout: "Chess pieces as a horde. Learn how each one moves, or get taken.",
    loop: "/media/loops/overlev",
    story: [
      "Kista City. The rain never stopped in Kista. Something else started instead.",
      "Tunnelbanan. The trains stand still. The things in the dark no longer move slowly. Körsbärsdalen. The flowers still bloom. They smell of blood now.",
      "Kyrkogården. These graves are open, from the inside. Industrin. The machines are still running. Nobody knows who starts them. H2O-Core. The source. Everything led here. Survive.",
    ],
    focus: [
      { label: "Pace", value: 88 },
      { label: "Chess", value: 80 },
      { label: "Camp", value: 62 },
      { label: "Zones", value: 70 },
    ],
    facts: [
      { label: "Made with", value: "Instinct" },
      { label: "Zones", value: "Kista City → H2O-Core" },
      { label: "Language", value: "Swedish" },
      { label: "Goal", value: "Defeat the King in H2O-Core" },
    ],
    repo: "https://github.com/Rebelyouthz/instinct",
  },
]

/** How the Waterdrop repositories relate. */
export const lineage = [
  "Waterdrop Pixi and the Space edition are the same game; the Space folder is the older copy.",
  "Emegent-waterdrop-2d, wd2d, wd2d2, wd2d2New and wd2d2Pixi are earlier or parallel passes of the canvas game.",
  "waterdroppixi-september is a snapshot archive of the same canvas line.",
  "Small-watersrop-survivor is a zip of the same frontend and backend, not a separate edition.",
  "ws is an empty repository. WaterdropSurvivorEmergent is a readme and no game.",
]

export type RoadmapRow = {
  id: string
  gameId: string
  date: string | null
  title: string
  status: Status
  detail: string
  next: string
}

export const roadmapSeed: RoadmapRow[] = [
  {
    id: "overlev-upload",
    gameId: "overlev",
    date: "2026-12-09",
    title: "Överlev goes up",
    status: "playable",
    detail: "A single-file canvas survivor made with Instinct. Six zones from Kista City to H2O-Core, a camp, a codex and a King to take.",
    next: "A public play link and a short trailer cut from the capture.",
  },
  {
    id: "remnant-ch2",
    gameId: "remnant",
    date: "2026-11-11",
    title: "Remnant, Chapter 2: Echoes of the Crash",
    status: "playable",
    detail: "Survive eight waves near the crash debris. Camp, rune tree and a resource run through the gate.",
    next: "Chapter 3, and a capture of the boss.",
  },
  {
    id: "unr-ident",
    gameId: "unremembered",
    date: "2026-11-04",
    title: "Studio ident and opening comic",
    status: "private",
    detail: "The TT Games ident and the twelve-panel opening comic, Once Upon a Crate, are in the private build.",
    next: "P3: the narrated intro into the sea shore, sword, bag and map, then the coastal forest.",
  },
  {
    id: "unr-checkpoint",
    gameId: "unremembered",
    date: "2026-10-24",
    title: "Verified opening checkpoint",
    status: "private",
    detail: "The game starts, the regression is fixed and the master plan is merged: five regions, five guilds, the LETHE chain.",
    next: "P1 input router and P2 save/load with stable IDs.",
  },
  {
    id: "hnt-release",
    gameId: "hnt",
    date: "2026-10-11",
    title: "Fourteen maps and films between the acts",
    status: "playable",
    detail: "Father and Son plays from Dock Street to the Processing Floor, solo, on the couch, or host and join online.",
    next: "A trailer, then a demo build link.",
  },
  {
    id: "core-public",
    gameId: "core",
    date: "2026-10-02",
    title: "Public canvas build: choose your form",
    status: "playable",
    detail: "React and PixiJS. Six forms, six weapons, seven enemies, two bosses, camp and skill data.",
    next: "Fold the best of it into V4.",
  },
  {
    id: "wd-september",
    gameId: "core",
    date: "2026-09-18",
    title: "September snapshot",
    status: "playable",
    detail: "The Pixi game frozen as an archive while new modes are tried out.",
    next: "Keep it as a reference build.",
  },
  {
    id: "wd-video-aug",
    gameId: "core",
    date: "2026-08-10",
    title: "Pixi gameplay video",
    status: "playable",
    detail: "A roguelike survivor bullet-hell, on the YouTube channel.",
    next: "Story bible on 23 August.",
  },
  {
    id: "v4-scaffold",
    gameId: "v4",
    date: "2026-07-06",
    title: "Native blueprint and scaffold",
    status: "building",
    detail: "Godot 4 project, event bus, object pools, spatial hash and the stat system.",
    next: "Phase 1: the player controller.",
  },
  {
    id: "sandbox-alpha",
    gameId: "sandbox",
    date: "2026-06-24",
    title: "Sandbox 2.0 at 0.810 alpha",
    status: "playable",
    detail: "Three.js survivor. Lake, camp, crash site, obelisk and A.I.D.A. 424 commits.",
    next: "Superseded by the 2D canvas line.",
  },
  {
    id: "wd-alpha",
    gameId: "core",
    date: "2026-02-26",
    title: "v0.001: the first public build",
    status: "playable",
    detail: "Three.js in a phone browser. Waves, a camp, a skill tree and the mascot. Five videos the same day.",
    next: "v0.390 by 11 March.",
  },
]

export type PlanStep = { id: string; title: string; detail: string; state: "done" | "now" | "next" | "later" }
export type Plan = { gameId: string; title: string; caption: string; steps: PlanStep[] }

/** Long-range plans, from each game's own design documents. */
export const plans: Plan[] = [
  {
    gameId: "v4",
    title: "Waterdrop Survivor V4",
    caption: "Thirteen phases. Each one ends in real, working Godot files.",
    steps: [
      { id: "p0", title: "Foundation and tooling", detail: "Project, object pools, spatial hash, save schema, event bus, input map.", state: "done" },
      { id: "p1", title: "Movement and combat feel", detail: "Momentum dash, roll, hit-stop, parry windows, a camera director.", state: "now" },
      { id: "p2", title: "Stat matrix", detail: "95+ stats with tagged modifier stacking and an inspector overlay.", state: "next" },
      { id: "p3", title: "Enemies and bosses", detail: "30+ archetypes, 10 multi-phase bosses, a wave director.", state: "later" },
      { id: "p4", title: "Weapons, skills, cards", detail: "90 weapons and skills, a 200-node radial tree, 80+ draft cards.", state: "later" },
      { id: "p5", title: "Camp and origins", detail: "Twelve buildings, bounty board, companion den, five or six origins.", state: "later" },
      { id: "p6", title: "Campaign to a real ending", detail: "Awakening → Crash Site → Obelisk → Rune Fragments → AI reveal → Final Confrontation.", state: "later" },
      { id: "p7", title: "Gore, VFX and juice", detail: "Impact-angle gore, pooled particles and decals, combo payoffs.", state: "later" },
      { id: "p8", title: "Endless and leaderboard", detail: "Infinite scaling with elite affixes, run summaries.", state: "later" },
      { id: "p9", title: "Meta layer", detail: "Expeditions, prestige altar, dailies, achievements.", state: "later" },
      { id: "p10", title: "Audio", detail: "Weapon sets, gore variants, adaptive music, pooled voices.", state: "later" },
      { id: "p11", title: "Performance", detail: "144 fps at max density, threaded AI ticks, quality tiers.", state: "later" },
      { id: "p12", title: "Polish and ship", detail: "Balance, writing pass, controller parity, native PC builds.", state: "later" },
    ],
  },
  {
    gameId: "unremembered",
    title: "Unremembered",
    caption: "A build order that keeps the game playable at every step.",
    steps: [
      { id: "u0", title: "P0 · Starts clean", detail: "The game boots, the regression is fixed, work in progress kept.", state: "done" },
      { id: "u1", title: "P1–P2 · Input and saves", detail: "Tap and hold, sprint toggle, save/load with stable IDs and migrations.", state: "now" },
      { id: "u3", title: "P3 · The intro", detail: "Narrated opening → sea shore → sword, bag and map → coastal forest.", state: "next" },
      { id: "u4", title: "P4–P5 · Inn to camp", detail: "Inn, raid, Gulper, toll road, then a cosy camp under the waterfall.", state: "later" },
      { id: "u6", title: "P6–P7 · Learning to fight", detail: "Ochre and Mira, the book, the first full combat package.", state: "later" },
      { id: "u8", title: "P8–P10 · Life between fights", detail: "Paperdoll and forge, inns and bounties, fishing, hunting, pets.", state: "later" },
      { id: "u11", title: "P11–P12 · Saltmarch", detail: "Spell chains, the Echo Arena, new weapon families, companions.", state: "later" },
      { id: "u13", title: "P13 · Acts III–V", detail: "Defence, loss and rebuilding. Four endings.", state: "later" },
    ],
  },
  {
    gameId: "hnt",
    title: "HnT",
    caption: "One night, fourteen maps, a film between every act.",
    steps: [
      { id: "h1", title: "Dock Street → Group Circle", detail: "Dock Street, Intake Lot, Fire Escapes, Group Circle.", state: "done" },
      { id: "h2", title: "Neon Exchange → City Hall", detail: "Neon Exchange, Waiting Room, Rail Bridge, City Hall.", state: "done" },
      { id: "h3", title: "Copay Orchard → Invoice Pier", detail: "Copay Orchard, Sleet Hour, Raven Grid, Ledger Dive, Invoice Pier.", state: "done" },
      { id: "h4", title: "Processing Floor", detail: "The Family Plan. The armor comes off first.", state: "done" },
      { id: "h5", title: "Trailer", detail: "Cut from the story films and the co-op fights.", state: "next" },
      { id: "h6", title: "Demo", detail: "A public build link once a demo is worth posting.", state: "later" },
    ],
  },
  {
    gameId: "overlev",
    title: "Överlev",
    caption: "Six zones of Kista after midnight.",
    steps: [
      { id: "o1", title: "Kista City", detail: "The rain never stopped in Kista.", state: "done" },
      { id: "o2", title: "Tunnelbanan", detail: "The trains stand still.", state: "done" },
      { id: "o3", title: "Körsbärsdalen", detail: "The flowers smell of blood now.", state: "done" },
      { id: "o4", title: "Kyrkogården", detail: "The graves are open, from the inside.", state: "done" },
      { id: "o5", title: "Industrin", detail: "Nobody knows who starts the machines.", state: "done" },
      { id: "o6", title: "H2O-Core", detail: "The source. Take the King.", state: "now" },
    ],
  },
]

export function getEntry(id: string) {
  return entries.find((entry) => entry.id === id) ?? null
}

export function editions() {
  return entries.filter((entry) => entry.series === "waterdrop")
}

export function mergeRoadmap(extra: RoadmapRow[]) {
  return [...roadmapSeed, ...extra].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
}

export function prettyDate(iso: string | null) {
  if (!iso) return "No source date"
  const [year, month, day] = iso.split("-").map(Number)
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  return `${day} ${months[(month || 1) - 1]} ${year}`
}

export const weapons = {
  spoon: { name: "Spoon", atk: 1, kibble: 20, blurb: "Humble. Still a weapon." },
  pin: { name: "Gold pin", atk: 2, kibble: 70, blurb: "A bright little stab." },
  bass: { name: "Bass guitar", atk: 3, kibble: 120, blurb: "Heavy string, short swing." },
  hose: { name: "Drop hose", atk: 3, kibble: 160, blurb: "It whips. It drips." },
  hammer: { name: "Pixel hammer", atk: 4, kibble: 210, blurb: "A square hit." },
} as const

export const armors = {
  blankie: { name: "Blankie", def: 1, kibble: 25, blurb: "Soft. Counts." },
  shell: { name: "Eggshell shard", def: 1, kibble: 60, blurb: "A piece of the first room." },
  leather: { name: "Leather vest", def: 2, kibble: 100, blurb: "Sleeves optional." },
  jacket: { name: "Rock jacket", def: 3, kibble: 170, blurb: "Loud, and harder to chew." },
} as const

export const hats = [
  { id: "cap", name: "Soft cap", credits: 50 },
  { id: "crown", name: "Spike crown", credits: 70 },
  { id: "bell", name: "Bell hat", credits: 60 },
]

export const eyeExtras = [
  { id: "shine", name: "Shine", credits: 40 },
  { id: "glint", name: "Star glint", credits: 55 },
]

export const hairs = [
  { id: "fluff", name: "Fluff" },
  { id: "locs", name: "Locs" },
  { id: "mohawk", name: "Mohawk" },
  { id: "spikes", name: "Rock spikes" },
  { id: "mullet", name: "Mullet" },
  { id: "page", name: "Page" },
  { id: "braids", name: "Braids" },
  { id: "fringe", name: "Wet fringe" },
  { id: "bald", name: "Bald" },
]

export const dyes = [
  { id: "ink", name: "Ink", hex: "#1a120c", rare: false },
  { id: "gold", name: "Gold", hex: "#e4b15a", rare: false },
  { id: "amber", name: "Amber", hex: "#c47a2a", rare: false },
  { id: "cream", name: "Cream", hex: "#f3e2c4", rare: false },
  { id: "copper", name: "Copper", hex: "#a85a32", rare: false },
  { id: "green", name: "Rare green", hex: "#3f6b45", rare: true },
  { id: "red", name: "Rare red", hex: "#8e2f2a", rare: true },
]

export const eyeColors = [
  { id: "ink", hex: "#1a120c" },
  { id: "gold", hex: "#e4b15a" },
  { id: "cream", hex: "#f3e2c4" },
  { id: "ember", hex: "#e07a2f" },
  { id: "green", hex: "#8fbf7a" },
]

export const skills = [
  { id: "nap", tree: "brawl" as const, name: "Nap", level: 5, train: 0, blurb: "A short head-first bump." },
  { id: "headbutt", tree: "brawl" as const, name: "Headbutt", level: 10, train: 1, blurb: "Heavy, and it shows." },
  { id: "spike", tree: "brawl" as const, name: "Spike Roll", level: 20, train: 2, blurb: "A rolling hit that favors speed." },
  { id: "encore", tree: "brawl" as const, name: "Encore", level: 30, train: 3, blurb: "Hits again, a little softer." },
  { id: "puff", tree: "guard" as const, name: "Puff Up", level: 5, train: 0, blurb: "The next hit lands smaller." },
  { id: "stare", tree: "guard" as const, name: "Stare", level: 10, train: 1, blurb: "The other side swings softer." },
  { id: "shed", tree: "guard" as const, name: "Shed", level: 20, train: 2, blurb: "The next hit loses its edge." },
  { id: "beg", tree: "care" as const, name: "Beg", level: 10, train: 0, blurb: "A small heal. The eyes do the work." },
  { id: "feast", tree: "care" as const, name: "Feast", level: 20, train: 1, blurb: "Heals more when hunger is high." },
  { id: "hype", tree: "care" as const, name: "Hype", level: 30, train: 2, blurb: "A short, louder swing." },
]

export const rivals = [
  { id: "pebble", name: "Pebble", line: "The studio bell. Adult, round, already in." },
  { id: "soot", name: "Soot", line: "Async loadout. Carries the pixel hammer." },
  { id: "wick", name: "Wick", line: "Prime. Collar on. Does not rush." },
]

export const pebble: { stage: Stage; mood: number; stats: Stats; genes: Genes } = {
  stage: "tuffie",
  mood: 82,
  stats: { str: 8, agi: 7, vit: 9, foc: 6, cha: 8, lck: 5 },
  genes: {
    body: "round",
    furLength: "fluff",
    furPrimary: "#e4b15a",
    furSecondary: "#1a120c",
    pattern: "belly",
    eyeShape: "round",
    eyeColor: "#1a120c",
    mouth: "line",
    earTuft: "two",
  },
}

export const creditPacks = [
  { sku: "pouch", name: "Pouch", sek: 29, credits: 50 },
  { sku: "tin", name: "Tin", sek: 79, credits: 150 },
  { sku: "crate", name: "Crate", sek: 179, credits: 400 },
]

export function passProducts() {
  return [
    ...entries.map((entry) => ({
      sku: `pass-${entry.id}`,
      name: `${entry.title} Early Access`,
      sek: 89,
      scope: entry.id,
    })),
    { sku: "pass-studio", name: "Studio pass", sek: 199, scope: "studio" },
  ]
}

export function productBySku(sku: string) {
  const pack = creditPacks.find((item) => item.sku === sku)
  if (pack) return { sku, name: pack.name, sek: pack.sek, kind: "credits" as const, credits: pack.credits, scope: "" }
  const pass = passProducts().find((item) => item.sku === sku)
  if (pass) return { sku, name: pass.name, sek: pass.sek, kind: "pass" as const, credits: 500, scope: pass.scope }
  return null
}

function bark(tag: string, texts: string[]) {
  return texts.map((text, index) => ({ id: `${tag}-${index}`, tag, text }))
}

export const barks = [
  ...bark("default", ["Here.", "What now?", "Gold light."]),
  ...bark("egg", ["Tap. Tap.", "Warm?", "Not yet."]),
  ...bark("hatch_soon", ["The shell ticks!", "Soon?", "Hold still!"]),
  ...bark("hunger_low", ["Food.", "The spoon?", "Belly says no."]),
  ...bark("mood_low", ["Hmph.", "Not today.", "Come closer?"]),
  ...bark("level_up", ["Again!", "Taller?", "That counted!"]),
  ...bark("game_waterdrop", ["Drip.", "The lake?", "Wet gold."]),
  ...bark("game_hnt", ["Father and son!", "Hit!", "Invoice?"]),
  ...bark("game_unremembered", ["Pixel dark.", "A sword?", "I forget."]),
  ...bark("idle", ["Zzz.", "Still here.", "Blink."]),
  ...bark("shop", ["Shiny.", "Not a box.", "Point at it."]),
  ...bark("roadmap", ["Next?", "Dates.", "Then that."]),
  ...bark("wall", ["Say it.", "Short!", "They can read."]),
  ...bark("breed_ready", ["Both say yes?", "Not alone.", "Three days."]),
  ...bark("energy_empty", ["Tomorrow.", "No more fights.", "Sleep it off."]),
  ...bark("win", ["Yes!", "Again?", "Mud on them."]),
  ...bark("loss", ["Ow.", "Again tomorrow?", "Gear stays."]),
  ...bark("feed", ["More.", "Good.", "Crunch."]),
  ...bark("pet", ["Again!", "Soft.", "Stay."]),
]

export const badgeInfo: Record<string, string> = {
  hatch: "First hatch",
  win: "First win",
  wish3: "Three wishlists",
  scout: "Scout",
  supporter: "Supporter",
  prime: "Prime",
  breed: "First breed",
  live: "First live win",
  streak: "Seven-day streak",
}

export const gameIds = entries.map((entry) => entry.id)
