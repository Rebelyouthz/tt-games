/**
 * What is under the surface of each game: the story told in order, the skill tree and the menus.
 * Story and lines are the games' own (Zero Point, Abyssal Slime and Överlev translated from Swedish).
 * Endings stay in the games.
 */

export type Beat = {
  /** Where it happens: a depth, an act, a street. */
  mark: string
  title: string
  text: string
  art: string
  say?: { who: string; line: string }[]
}

export type Shot = { src: string; name: string; note: string }

export type Depth = {
  /** The lead of the story, one sentence. */
  lead: string
  beats: Beat[]
  tree: { name: string; line: string }
  menus: Shot[]
}

const at = (game: string) => (name: string) => `/media/depth/${game}/${name}`
const zp = at("zero-point")
const sl = at("abyssal-slime")
const un = at("unremembered")
const hn = at("hnt")
const ov = at("overlev")
const wd = at("waterdrop")

export const depths: Record<string, Depth> = {
  "zero-point": {
    lead: "Liv promised to be home in nine minutes. She is a lifetime late, and her daughter kept the coffee warm.",
    beats: [
      {
        mark: "The promise",
        title: "Nine minutes",
        art: zp("s-stones"),
        text: "For twelve years Liv has worked for Meridian, who send people through time to bring back things that were never made here. Stonehenge is a routine job: open the passage under the stones, lift out a plate, be home before the kitchen timer rings. Her daughter Sera is sixteen, one hand in plaster, learning to tie a knot with the other.",
      },
      {
        mark: "The capsule",
        title: "Seventeen marks",
        art: zp("s-ring"),
        text: "Liv wakes in a time capsule by the stones and reads her own name off her jacket. Somebody has scratched seventeen marks in the glass. A broken aerial knocks three times. She answers with two before she remembers why, and the voice on the radio begins to cry. Down the path lies a katana with a red knot, and her fingers know the knot.",
      },
      {
        mark: "The camp",
        title: "Older than her mother",
        art: zp("s-camp"),
        text: "The first time Liv falls she comes to in a chalk quarry, by a cold hearth, in front of a woman with grey in her hair. It is Sera. For Liv it has been minutes. Sera has had time to grow older than her mother. Together they clear the hearth, and house by house the glade turns into somewhere to come home to. Inez trades from her cart and never says quite everything.",
        say: [{ who: "Sera", line: "Write today's date. We can start counting from here." }],
      },
      {
        mark: "Act I · Salisbury",
        title: "The ring and the vault",
        art: zp("s-warden"),
        text: "Through the chalk passages under Salisbury to the plate that started it. The Ring Warden who guards it wears Meridian's name badge number one, and the dust on its collar is the same as on Liv's.",
      },
      {
        mark: "Act II · The Glass Desert",
        title: "The witness",
        art: zp("s-desert"),
        text: "The foxes, snakes and vultures on the pillars of Göbekli Tepe lead down to a layer of glass, and from there to a transmitter that runs through the whole earth. Something down there has borrowed Sera's voice. It answers with the wrong number of knocks.",
      },
      {
        mark: "Act III · Antarctica",
        title: "The inner sky",
        art: zp("s-ice"),
        text: "The coffee machine is still on in an empty station. Under the ice shaft hangs a sky that shows Liv every kitchen where she came home on time. Sera cannot see a single one. What the plates can undo has a price now, and it is the woman standing next to her.",
      },
    ],
    tree: { name: "The Memory Weave", line: "Sixty-five skills in sixteen branches. Turn the wheel, build a Liv, and send the link to a friend." },
    menus: [
      { src: zp("equip"), name: "Fitting room", note: "Dress Liv, compare every piece, watch her walk in it." },
      { src: zp("mods"), name: "Weapon mods", note: "The blade turns in 3D while the parts go on." },
      { src: zp("weave"), name: "Memory Weave", note: "Skills light up along their branches, each with its own clip." },
      { src: zp("workbench"), name: "Workbench", note: "Raise the level, or fuse three alike into the next rarity." },
      { src: zp("hatchery"), name: "Hatchery", note: "Five folk-tale companions to hatch, train, breed and merge." },
      { src: zp("clinic"), name: "Implant clinic", note: "Legs, optics, a neural link. Each one changes how she moves." },
      { src: zp("observatory"), name: "Observatory", note: "Etch a bonus into the cards you draw in the field." },
      { src: zp("upgrade"), name: "Level up", note: "Three cards, one choice, and the fight goes on." },
    ],
  },

  "abyssal-slime": {
    lead: "A machine pulled half a village into the shaft. A lab slime called Vex goes down to bring them home, one by one.",
    beats: [
      {
        mark: "The village",
        title: "What is left of Randen",
        art: sl("village"),
        text: "When Overseer-9 woke the saws it dragged half of Randen down with it. Dr Kaelen keeps a tank running at the edge of the hole, and grows Vex back every time the shaft wins.",
        say: [
          { who: "Kaelen", line: "My friends are still down there." },
          { who: "Vex", line: "Then we fetch them." },
        ],
      },
      {
        mark: "130 to 300 m",
        title: "A key with an eye, a hammer in the wall",
        art: sl("s-mine"),
        text: "The key to Skarv's clinic lies behind a door in the shaft wall. Further down, the smith Rost has been hitting the same rock for eleven days. Every person you find gets a house going again up in the village, and every house makes the next dive deeper.",
        say: [
          { who: "Rost", line: "I was expecting a rescue patrol." },
          { who: "Vex", line: "I am the patrol." },
        ],
      },
      {
        mark: "620 m",
        title: "The voice in the ice",
        art: sl("s-frost"),
        text: "Sprak, the radio operator, has spent a week at the frost aerial talking to nobody. With the crystal back in the mast the whole shaft can be heard, and so can the countdown. The saws reach Randen in twelve days.",
      },
      {
        mark: "1 000 m",
        title: "The valve",
        art: sl("s-forge"),
        text: "Lut the engineer has held a valve shut for three days so the acid would not reach the village. Lut has also seen a purple capsule being carried down to the cloning chamber, with something small asleep in it.",
        say: [
          { who: "Lut", line: "It looked like you." },
          { who: "Vex", line: "… Like me?" },
        ],
      },
      {
        mark: "1 500 to 2 050 m",
        title: "The other capsule",
        art: sl("s-crystal"),
        text: "Vex has a sister. She has been waiting for somebody to be called something, so she takes the name Nova. She also remembers what the machine is afraid of: a seal it locked away itself, down in the crystal crypt.",
        say: [{ who: "Nova", line: "Are you me?" }],
      },
      {
        mark: "3 000 m",
        title: "The heart of the machine",
        art: sl("s-boss"),
        text: "The core code lies in the archive at 2 650 metres. Without it the machine only builds itself a new body. With it, everyone in Randen is on the radio when Vex drops the last stretch.",
        say: [
          { who: "Overseer-9", line: "Bring everything you have. It will not be enough." },
          { who: "Rost", line: "Then you hit first. I have kept the forge warm all night." },
        ],
      },
    ],
    tree: { name: "Four ways to be a slime", line: "Movement, bounce, weapons and body. Every branch ends in something that breaks the rules." },
    menus: [
      { src: sl("village"), name: "Randen", note: "The village fills up again as you bring people home." },
      { src: sl("levelup"), name: "Mutations", note: "Every level in the shaft is a new card." },
      { src: sl("genes"), name: "Gene lab", note: "What you keep between dives." },
      { src: sl("armory"), name: "Armoury", note: "Rost's guns, from pop to thunder." },
      { src: sl("clinic"), name: "Skarv's clinic", note: "Chrome no slime has worn before." },
      { src: sl("species"), name: "Species", note: "Five bodies, five ways down." },
      { src: sl("chapters"), name: "The story so far", note: "Who is home, and who is still down there." },
    ],
  },

  unremembered: {
    lead: "In Vael a name can be taken from you, and everything attached to it goes too. Ash is what was left over.",
    beats: [
      {
        mark: "Before",
        title: "The copied register",
        art: un("s-lanterns"),
        text: "Ash belonged to a small cell that traced missing people through the Order's transport lists, payments and seals. Inside a prison archive he found proof: the missing were alive when their names were struck out. He sent a freed prisoner off with a copy and held the gate long enough for them to get away.",
      },
      {
        mark: "The Archive of Lethe",
        title: "What they took",
        art: un("s-jars"),
        text: "They forced the way to his friends out of him and burned the hideout. Then they went through his memories again and stripped away almost everything: faces, purpose, his own name. Nobody asked him. The ship was bound for the southern quarantine, and he went over the rail.",
        say: [{ who: "An official", line: "Execution leaves a story. Stage Four leaves nothing to tell." }],
      },
      {
        mark: "Act I",
        title: "A Place Not on the Map",
        art: un("s-ashore"),
        text: "Ash wakes on Reedwake shore with a sword he does not remember owning. With Kettle he builds a hidden camp under a waterfall for people the registers have erased. Ochre, a fighter who had stopped teaching, is the first to trust him.",
      },
      {
        mark: "Act II",
        title: "The Price of Yesterday",
        art: un("s-forge"),
        text: "Saltmarch sells memories: as medicine, as evidence, as a luxury. No single flashback can be trusted, so Ash needs three proofs that cannot be argued with. Names from the old cell turn up on a warrant board on the quay.",
      },
      {
        mark: "Act III",
        title: "A Face Borrowed Twice",
        art: un("s-mask"),
        text: "Two witnesses, two stories, both about him. One guest at a dinner has no childhood to speak of. What Ash did on the night he was caught begins to look like a late try at stopping something he had helped to build.",
      },
      {
        mark: "Acts IV and V",
        title: "The Bell at Home",
        art: un("s-bell"),
        text: "A feast in rooms you built, with fish you caught and pets you trained. Then the bell rings. After it comes the White Silence, and four ways for it to end.",
      },
    ],
    tree: { name: "The Constellation", line: "Fifty-six stars around Ash. Blade, guard and bow on one side of the sky; trail, vitality and earth on the other." },
    menus: [
      { src: un("equipment"), name: "The book: equipment", note: "Everything Ash is lives in one book. He stands on the page as you dress him." },
      { src: un("constellation"), name: "The book: constellation", note: "Skills are stars on a dark page, with the technique explained beside them." },
    ],
  },

  hnt: {
    lead: "They were billed for twelve sessions of family therapy they never attended. Tonight they do the homework.",
    beats: [
      {
        mark: "Raven Wharf",
        title: "Past due",
        art: hn("clinic"),
        text: "The Basement Clinic still has the lights on. Mayor Raven holds the eviction and the invoice on the same clipboard. To keep the flat, the fridge and the Son's tutoring license, the two of them have to hand in coping evidence before morning.",
        say: [
          { who: "The Son", line: "They billed us for a session we skipped. That's not a metaphor." },
          { who: "The Father", line: "I was networking. In the alley. With my feelings." },
        ],
      },
      {
        mark: "Maps 1 to 4",
        title: "Bring Benny home",
        art: hn("s-dock"),
        text: "Collector Gant keeps Benny in a container at the end of Dock Street. Benny can fix the hideout, so Benny comes first. Rico sits in a car boot at the Intake Lot, with a boot on the car. Then up the Fire Escapes, and into Group Circle.",
        say: [
          { who: "Benny", line: "You two actually came for me. Nobody comes for the co-signer." },
          { who: "The Father", line: "Family shows up. Eventually." },
        ],
      },
      {
        mark: "Maps 5 to 8",
        title: "The landlord has throwing stars",
        art: hn("s-neon"),
        text: "Neon Exchange, where agents tax the smile. The Waiting Room, where something else got here first. Rail Bridge, where the boxcars are roofs. At the end of it stands City Hall, and Mayor Raven does not share the mortgage.",
        say: [
          { who: "The Son", line: "Is that a skinwalker?" },
          { who: "The Father", line: "THAT is a skinwalker." },
        ],
      },
      {
        mark: "Maps 9 to 11",
        title: "The wellness weekend",
        art: hn("s-orchard"),
        text: "The clinic also billed them for a retreat. So: a lake, a forest, a silo with a rope and a scarecrow named Ken. Then the orchard freezes over, and the way back to town is a stolen courier car.",
        say: [
          { who: "The Father", line: "I networked. With a scarecrow. It had better posture." },
        ],
      },
      {
        mark: "Maps 12 to 14",
        title: "The Family Plan",
        art: hn("s-hall"),
        text: "They fall into a flooded vault, come up at Invoice Pier, and Dr. Splint has the original. But Splint is middle management. On the Processing Floor waits the Director, wearing the bill. The armour comes off first.",
        say: [
          { who: "The Son", line: "Bandage first. That's enabling. Do it anyway." },
        ],
      },
    ],
    tree: { name: "Three trees, nine trunks", line: "One tree for brawling, one for the survivor hours, one for the rooftops. Seventy feelings with numbers." },
    menus: [
      { src: hn("clinic"), name: "The Basement Clinic", note: "Seven rooms to build up between the acts." },
      { src: hn("build"), name: "Build", note: "The brawl tree: body, street and show." },
      { src: hn("heroes"), name: "Heroes", note: "The Son and the Father level up on their own." },
      { src: hn("gear"), name: "Locker", note: "Full suits have their own trick. The cape glides." },
      { src: hn("levelup"), name: "Level up", note: "Pick one rule for this run." },
    ],
  },

  overlev: {
    lead: "The rain never stopped in Kista. Something else started instead, and it moves like a game of chess.",
    beats: [
      {
        mark: "The camp",
        title: "The fire is still burning",
        art: ov("camp"),
        text: "The camp is abandoned, but somebody left the fire on. You are a pawn that fell off the board. Everything you scrape together out there builds a house back here: a smithy, a radio, a workshop, a bar. Then the radio crackles.",
        say: [{ who: "The radio", line: "You were offline when the power went. That's why they can't read you." }],
      },
      {
        mark: "Zones 1 to 3",
        title: "Kista, the tunnels, the cherry valley",
        art: ov("s-kista"),
        text: "The rooks come in straight lines and the knights jump in an L. In the tunnels the trains stand still, and what lives in the dark is no longer slow. In the valley the cherry trees are still in bloom. They smell of blood now.",
        say: [{ who: "The radio", line: "Every zone is a block that went quiet. Every night is a new broadcast." }],
      },
      {
        mark: "Zones 4 and 5",
        title: "Open from the inside",
        art: ov("s-graves"),
        text: "The graves in the churchyard are open, and nobody dug them. In the industrial quarter the machines are still running, and nobody knows who starts them.",
      },
      {
        mark: "Zone 6 · H2O-Core",
        title: "The King",
        art: ov("s-king"),
        text: "The source. Everything led here, and the King is still broadcasting. Survive long enough and it is your move.",
        say: [{ who: "The radio", line: "They call the signal H2O. It sounds like water. It isn't water. It's a voice counting down." }],
      },
    ],
    tree: { name: "Eight branches of staying alive", line: "Any road in is enough here: one skill before it opens the next. The big drops at the ends are keystones." },
    menus: [
      { src: ov("tree"), name: "Skill tree", note: "Roads cross between the branches." },
      { src: ov("workshop"), name: "Workshop", note: "Parts and element cores for every weapon." },
      { src: ov("levelup"), name: "Level up", note: "Weapons, auto weapons and abilities." },
      { src: ov("camp"), name: "Base camp", note: "Walk around in what you have built." },
      { src: ov("cards"), name: "Card draw", note: "An epic or better within eight cards." },
      { src: ov("codex"), name: "Codex", note: "Every kind of foe has a line, and a reward for meeting it often." },
    ],
  },
  waterdrop: {
    lead: "A drop in a lake in Dalarna was woken up, given a face, and never asked. All it wants is to be the lake again.",
    beats: [
      {
        mark: "Dalarna, dusk",
        title: "Nothing ever happens here",
        text: "Pines, a boat, a still lake. One drop of water in it, with no ambition beyond the one it has always had: to go on being the lake.",
        art: wd("s-lake"),
      },
      {
        mark: "The same evening",
        title: "It did not land. It ploughed.",
        text: "A scout ship comes down through the trees and leaks into the water. One drop drinks it. Now it has a body, a face and a temper, and it is furious about all three.",
        art: wd("s-crash"),
        say: [{ who: "The Waterdrop", line: "The hell is this…" }],
      },
      {
        mark: "The station",
        title: "A.I.D.A. draws a map",
        text: "The only thing alive in the wreck is a voice. She explains in small pictures, as if to a houseplant, and she has a plan. There is a dead station to clean, power and move into. Every room you switch on makes you stronger. She is very keen on the rooms.",
        art: wd("s-station"),
        say: [{ who: "A.I.D.A.", line: "Oh good. You are awake." }],
      },
      {
        mark: "The detours",
        title: "Older than anybody's maps",
        text: "Stone circles that turn out to be machinery. A bunker with gold taps under the crust. A wall of ice at the edge of things. The drop learns the secret history of the world by accident, and is mostly annoyed that it is in the way.",
        art: wd("s-stones"),
      },
      {
        mark: "In orbit",
        title: "A rib off the station",
        text: "They come at the hull in waves: slimes, eyes, things with too many teeth. The first weapon is a piece of the station itself. After that come twenty-nine more, and every one of them can be tuned.",
        art: wd("s-orbit"),
      },
      {
        mark: "Further out",
        title: "There is a way home",
        text: "Somewhere past the moon there is a machine that can put a drop back into a lake. Getting there means trusting the one who drew the map. How that goes is in the game.",
        art: wd("s-far"),
      },
    ],
    tree: { name: "The wheel", line: "Ten branches and eighty-three skills, straight from the game. Dash first. Everybody says so." },
    menus: [
      { src: wd("forms"), name: "Choose your form", note: "Six drops. Six ways to start." },
      { src: wd("station"), name: "The station", note: "Walk it room by room. Each one opens when it has power." },
      { src: wd("skills"), name: "Skill wheel", note: "The one above, as it looks in the game." },
      { src: wd("talents"), name: "Talents", note: "Combos and finishers for the weapon in your hand." },
      { src: wd("smith"), name: "Weaponsmith", note: "Thirty weapons. Chamber, scope, nozzle, runes." },
      { src: wd("levelup"), name: "Level up", note: "Three cards in the middle of the swarm." },
      { src: wd("hall"), name: "The hall", note: "Story, maps, raids, pets and what to do next." },
      { src: wd("remnant"), name: "Remnant: the camp", note: "The newest build. Quest hall, rune tree, and a gate to bring timber home through." },
    ],
  },
}
