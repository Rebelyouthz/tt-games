/**
 * The sales side of each game page: what it is in one line, what the trailer shows, how you grow,
 * and where it stands. Every line is taken from the game's own design notes or builds.
 */

export type Pitch = {
  id: string
  /** One sentence for a stranger. */
  hook: string
  /** Shown beside the trailer; each one starts the trailer where it is on screen. */
  features: { title: string; text: string; chapter: string }[]
  grow: { title: string; text: string }[]
  glance: { label: string; value: string }[]
  /** There is a build to ask for. */
  alpha: boolean
  /** Name of the trailer in src/data/trailers.json and /media/film/<trailer>-trailer.*. */
  trailer: string
}

export const pitches: Pitch[] = [
  {
    id: "unremembered",
    hook: "An HD-2D action RPG about a man who washes up with no memory, in a land where names can be taken.",
    features: [
      { chapter: "fight", title: "Cut, guard, read the body", text: "Light and heavy cuts, timing, and the enemy in front of you. Fox's Mark is light, light, heavy." },
      { chapter: "finish", title: "Finish them up close", text: "A goblin is hoisted. A captain is brought to his knee. Every kind of foe ends its own way." },
      { chapter: "skills", title: "One book, everything you are", text: "Constellation, spells, equipment and the map are chapters in the same book. You turn the pages." },
      { chapter: "world", title: "A world that takes names", text: "In Vael a name can be taken from you, and so can everything attached to it. Ash wakes on a night shore." },
    ],
    grow: [
      { title: "Learn the fight", text: "From single cuts to Fox's Mark, the bow and the spells." },
      { title: "Build the camp", text: "Rooms, fish and pets for the people the registers erased." },
      { title: "Prove a memory", text: "No single flashback can be trusted. Three independent proofs open one." },
      { title: "Five acts", text: "From A Place Not on the Map to What We Choose to Keep, with four endings." },
    ],
    glance: [
      { label: "Status", value: "In development, private build" },
      { label: "Platform", value: "PC" },
      { label: "Engine", value: "Godot 4.7" },
      { label: "Players", value: "Single player" },
      { label: "Release", value: "Not announced" },
    ],
    alpha: true,
    trailer: "unremembered",
  },
  {
    id: "hnt",
    hook: "A father and son beat their way through one night of debt, therapy invoices and a mayor with a clipboard. Bring a second player.",
    features: [
      { chapter: "fight", title: "Couch co-op, or host and join", text: "Play the Father or the Son solo, share the couch, or host a game and let a friend join online." },
      { chapter: "maps", title: "One night, a whole city of maps", text: "Dock Street, the Intake Lot, the Fire Escapes, Neon Exchange, City Hall, Copay Orchard and on to the Processing Floor." },
      { chapter: "hub", title: "The Basement Clinic", text: "Between acts you go home: buildings, a locker, awards, and a couch that charges rent." },
      { chapter: "boss", title: "Bosses with paperwork", text: "Collector Gant, Mayor Raven and the Family Plan. The armor comes off first." },
    ],
    grow: [
      { title: "File the evidence", text: "Collect coping evidence and file it in blood. The Son keeps his tutoring license, the Father keeps the fridge." },
      { title: "Build the clinic", text: "Gold from every act goes into the hub, the locker and the dojo." },
      { title: "Map by map", text: "From Dock Street to the Processing Floor, with a film between every act." },
      { title: "Two players", text: "Solo, couch, or host and join." },
    ],
    glance: [
      { label: "Status", value: "Alpha, by request" },
      { label: "Platform", value: "PC" },
      { label: "Engine", value: "Godot 4.7" },
      { label: "Players", value: "1–2, couch or online" },
      { label: "Release", value: "Not announced" },
    ],
    alpha: true,
    trailer: "hnt",
  },
  {
    id: "zero-point",
    hook: "A mother steps out of a time capsule by Stonehenge, a lifetime late. Katana, guns, and a swarm made of the hours in between.",
    features: [
      { chapter: "fight", title: "Blade first, gun second", text: "Cut close, shoot far, and guard as the blow lands. Time it right and the world slows down." },
      { chapter: "cards", title: "A new build every run", text: "Level up, take a card, refine it. Lightning, meteors and frost start working on their own, then together." },
      { chapter: "skills", title: "The Memory Weave", text: "Sixty-five skills in sixteen branches, learned at home and kept for good." },
      { chapter: "camp", title: "A camp in a chalk quarry", text: "Hearth, forge, clinic, hatchery, observatory. Build the rooms, fit the weapons, read the letters from Sera." },
      { chapter: "boss", title: "Wardens at the gates", text: "Every map keeps something large at the end of it." },
    ],
    grow: [
      { title: "Take a card", text: "Every level in a run offers three, and each one can be refined." },
      { title: "Weave a memory", text: "Skill points at home open branches from melee to evolution." },
      { title: "Forge and fit", text: "Weapons, runes and implants, turned over in your hands in 3D." },
      { title: "Raise the camp", text: "Nine buildings, from the stone ring to the star lens." },
    ],
    glance: [
      { label: "Status", value: "Alpha, by request" },
      { label: "Platform", value: "Browser" },
      { label: "Engine", value: "Three.js" },
      { label: "Players", value: "Single player" },
      { label: "Language", value: "English" },
    ],
    alpha: true,
    trailer: "zero-point",
  },
  {
    id: "abyssal-slime",
    hook: "You are a lab slime with a gun, falling three kilometres down a mine with a saw for a ceiling.",
    features: [
      { chapter: "fight", title: "Bounce, shoot, keep falling", text: "Land on enemies to bounce off them, chain the hits, and never stop: the ceiling follows you down." },
      { chapter: "cards", title: "Mutate on the way", text: "Every level offers three mutations. A plasma injector, a thicker membrane, a rubber core." },
      { chapter: "zones", title: "Choose your shaft", text: "Mine, frost, acid, magma, crystal, core. The way down splits, and only one side pays." },
      { chapter: "loot", title: "Trade in the dark", text: "Merchants, vaults and heavy chests, if you can afford to stop falling." },
      { chapter: "lab", title: "A lab to come back to", text: "Seven buildings, a ripperdoc, an armory, five species of slime and a tree of genes." },
      { chapter: "boss", title: "Six arenas", text: "Every zone keeps something at the bottom, and it has the room to itself." },
    ],
    grow: [
      { title: "Mutations", text: "Three cards a level, for as long as the dive lasts." },
      { title: "The lab", text: "Seven buildings in three levels each, paid for in gold and biomass." },
      { title: "Implants and relics", text: "Fit Vex at the ripperdoc, and collect relics that work in sets." },
      { title: "New species", text: "Vex-01, Obsidian, Volt-9, Myco and Chronozero." },
    ],
    glance: [
      { label: "Status", value: "Alpha, by request" },
      { label: "Platform", value: "Browser" },
      { label: "Engine", value: "PixiJS" },
      { label: "Players", value: "Single player" },
      { label: "Language", value: "Swedish" },
    ],
    alpha: true,
    trailer: "abyssal-slime",
  },
  {
    id: "overlev",
    hook: "You are a pawn that fell off the board. Survive the night in Kista while the chess pieces hunt you, and take the King.",
    features: [
      { chapter: "fight", title: "Chess pieces as a horde", text: "Rooks hunt in straight lines, knights jump in L-shapes. Learn how each one moves, or get taken." },
      { chapter: "cards", title: "Stronger every level", text: "Pick an upgrade in the middle of the night and get back to it." },
      { chapter: "camp", title: "A camp and a codex", text: "Between runs you build up the camp and fill in the codex, piece by piece." },
    ],
    grow: [
      { title: "Read the pieces", text: "Every enemy moves like its chess piece. Knowing them is the first upgrade." },
      { title: "Grow stronger", text: "Level up during the night and build the camp between runs." },
      { title: "Take the King", text: "Six zones end in H2O-Core." },
    ],
    glance: [
      { label: "Status", value: "Alpha, by request" },
      { label: "Platform", value: "Browser" },
      { label: "Made with", value: "Instinct" },
      { label: "Players", value: "Single player" },
      { label: "Language", value: "Swedish" },
    ],
    alpha: true,
    trailer: "overlev",
  },
  {
    id: "core",
    hook: "A drop of water, a broken station and a swarm. Choose your form and try to get home.",
    features: [
      { chapter: "journey", title: "From a phone to here", text: "The first build ran in a phone browser in February. The trailer starts there and ends with the game as it is now." },
      { chapter: "forms", title: "Choose your form", text: "Pure Drop, Emberkin, Voidwalker, Runebearer, Eye-bound or Spectre. A.I.D.A. awakens." },
      { chapter: "fight", title: "Six weapons, one swarm", text: "The first weapon is a rib snapped off the station. Everything else you earn." },
      { chapter: "cards", title: "Level up in the middle of it", text: "Cards, weapons and two bosses, with the swarm still coming." },
      { chapter: "camp", title: "A camp and a skill tree", text: "Between runs the camp is still there, and the skill tree keeps what you learned." },
    ],
    grow: [
      { title: "Pick a form", text: "Six forms, each with its own start." },
      { title: "Level in the swarm", text: "Cards on level-up, weapons and bosses." },
      { title: "Back to camp", text: "Spend what you brought home on the skill tree." },
    ],
    glance: [
      { label: "Status", value: "Alpha, by request" },
      { label: "Platform", value: "Browser, desktop" },
      { label: "Made with", value: "React and PixiJS" },
      { label: "Players", value: "Single player" },
    ],
    alpha: true,
    trailer: "waterdrop",
  },
]

export const getPitch = (id: string) => pitches.find((p) => p.id === id)
