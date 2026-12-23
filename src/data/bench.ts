/**
 * The mod benches of Zero Point and Unremembered. Every combination is a render of the game's own
 * model: /media/bench/<weapon>-<choice in slot 1>-<slot 2>-….avif, where 0 is an empty slot.
 * Names and numbers are the games', and so are the words of Unremembered's mods.
 */

export type Give = [stat: string, amount: number, unit: string]
export type Part = { name: string; line: string; gives: Give[] }
export type Slot = { name: string; x: number; y: number; parts: Part[] }
export type Arm = {
  /** The picture fills its frame from top to bottom. */
  tall?: boolean
  id: string
  name: string
  slots: Slot[]
}
export type Bench = { title: string; line: string; arms: Arm[]; film?: { base: string; line: string } }

const barrel: Part = { name: "Precision Barrel", line: "Longer, straighter, heavier hits.", gives: [["Damage", 27, "%"]] }
const muzzle: Part = { name: "Echo Muzzle", line: "Every shot arrives with the next one already on its way.", gives: [["Fire rate", 18, "%"], ["Damage", 5, "%"]] }
const magazine: Part = { name: "Extended Magazine", line: "Six more reasons to stay a little longer.", gives: [["Rounds", 6, ""], ["Damage", 5, "%"]] }
const sight: Part = { name: "Reflex Sight", line: "Pulls the spread in tight.", gives: [["Spread", -40, "%"], ["Damage", 5, "%"]] }

export const benches: Record<string, Bench> = {
  "zero-point": {
    title: "Fit the weapon",
    line: "Parts sit on the model in the game, and here too. Each one costs Warden couplings, and each one changes the fight.",
    arms: [
      {
        id: "katana",
        name: "Katana",
        slots: [
          { name: "Wrap", x: 17.4, y: 48.1, parts: [{ name: "Grip Wrap", line: "New silk, quicker hands.", gives: [["Swing speed", 18, "%"], ["Damage", 5, "%"]] }] },
          { name: "Edge", x: 64.1, y: 46.7, parts: [{ name: "Rune Edge", line: "A line of light along the blade.", gives: [["Damage", 27, "%"]] }] },
          { name: "Guard", x: 32.1, y: 47.8, parts: [{ name: "Guard Plate", line: "Something solid between Liv and the rest.", gives: [["Health", 16, ""], ["Damage", 5, "%"]] }] },
          { name: "Sheath", x: 80, y: 55.5, parts: [{ name: "Wind Sheath", line: "The blade is out before they hear it.", gives: [["Damage", 5, "%"]] }] },
        ],
      },
      {
        id: "rifle",
        name: "Assault rifle",
        slots: [
          { name: "Sight", x: 41.7, y: 26, parts: [sight] },
          { name: "Magazine", x: 40.3, y: 63.5, parts: [magazine] },
          { name: "Barrel", x: 69.2, y: 43.7, parts: [barrel] },
          { name: "Muzzle", x: 89.1, y: 44.9, parts: [muzzle] },
        ],
      },
      {
        id: "shotgun",
        name: "Shotgun",
        slots: [
          { name: "Sight", x: 43.3, y: 27.7, parts: [sight] },
          { name: "Magazine", x: 41.2, y: 62.2, parts: [magazine] },
          { name: "Barrel", x: 70.6, y: 44.2, parts: [barrel] },
          { name: "Muzzle", x: 89.8, y: 45.4, parts: [muzzle] },
        ],
      },
    ],
  },

  unremembered: {
    title: "At the mod bench",
    line: "Ash lays the weapon on the bench in his own camp, and the smithing is played out by hand: grinding, wrapping, balancing, engraving. Every mod shows on the blade he then carries.",
    film: { base: "/media/loops/unremembered-bench", line: "The bench in the game: an ember engraving, a heavier edge, then a repeating mechanism on the crossbow." },
    arms: [
      {
        id: "sword",
        name: "Longsword",
        slots: [
          { name: "Edge", x: 78, y: 47, parts: [
            { name: "Fine Grind", line: "A thin, polished edge that opens what it touches.", gives: [["Attack", 1, ""], ["Sword damage", 2, "%"]] },
            { name: "Heavy Bevel", line: "A blunt, stubborn angle. It splits rather than slices.", gives: [["Attack", 2, ""], ["Swing speed", -2.5, "%"]] },
            { name: "Lightened Blade", line: "Steel taken out of the middle where it only weighed.", gives: [["Swing speed", 5, "%"], ["Knockback", -6, "%"]] },
          ] },
          { name: "Engraving", x: 52, y: 50, parts: [
            { name: "Ember Engraving", line: "Lines cut along the fuller and filled with ember glass.", gives: [["Attack", 1, ""], ["Counter damage", 5, "%"]] },
            { name: "Warding Script", line: "Old words for a closed door.", gives: [["Guard", 4, ""], ["Guard recovery", 1.5, "/s"]] },
          ] },
          { name: "Grip", x: 17.6, y: 50, parts: [
            { name: "Cord-wrapped Grip", line: "Waxed cord over leather. The hand knows where it is.", gives: [["Parry window", 12, " ms"]] },
            { name: "Wire-bound Grip", line: "Twisted brass wire. It does not slip, wet or bloody.", gives: [["Sword damage", 3, "%"]] },
          ] },
          { name: "Pommel", x: 7.6, y: 50, parts: [
            { name: "Weighted Pommel", line: "A fist of steel behind the hand. Heavy cuts land heavier.", gives: [["Heavy cuts", 6, "%"], ["Knockback", 8, "%"], ["Swing speed", -2, "%"]] },
            { name: "Balanced Pommel", line: "Turned until the blade rests level on one finger.", gives: [["Swing speed", 3.5, "%"]] },
            { name: "Jewelled Pommel", line: "Somebody's inheritance. It catches the light when you counter.", gives: [["Health", 4, ""], ["Counter damage", 6, "%"]] },
          ] },
        ],
      },
      {
        id: "crossbow",
        tall: true,
        name: "Crossbow",
        slots: [
          { name: "Mechanism", x: 41.6, y: 42, parts: [
            { name: "Goat's-foot Lever", line: "Two prongs and a long arm. Spanned in one pull.", gives: [["Reload speed", 20, "%"]] },
            { name: "Repeating Mechanism", line: "Six bolts in a box, a crank and a brass gear. Hold the trigger.", gives: [["Bolts", 6, ""]] },
          ] },
          { name: "Limbs", x: 27.4, y: 73, parts: [
            { name: "Steel Prod", line: "Spring steel instead of wood. It hits like a door.", gives: [["Bolt attack", 3, ""], ["Reload speed", -6, "%"]] },
          ] },
          { name: "String", x: 32.6, y: 24, parts: [
            { name: "Waxed String", line: "Beeswax, rubbed in warm. Quick off the fingers, dry in the rain.", gives: [["Draw speed", 3, "%"], ["Reload speed", 5, "%"]] },
            { name: "Twisted Sinew String", line: "Four strands of red deer sinew, twisted against each other.", gives: [["Bolt attack", 1, ""], ["Bolt damage", 3, "%"]] },
          ] },
          { name: "Stock", x: 71, y: 46, parts: [
            { name: "Fitted Stock", line: "Cut to Ash's shoulder. The bolt goes where the eye went.", gives: [["Aim", 2.5, " cm"], ["Reload speed", 4, "%"]] },
          ] },
        ],
      },
      {
        id: "shield",
        tall: true,
        name: "Shield",
        slots: [
          { name: "Rim", x: 36, y: 28, parts: [
            { name: "Iron Rim", line: "Hammered round the edge while it was still red.", gives: [["Guard", 4, ""], ["Armour", 1, ""]] },
          ] },
          { name: "Boss", x: 49, y: 50, parts: [
            { name: "Spiked Boss", line: "The middle of the shield has an opinion.", gives: [["Attack", 1, ""], ["Counter damage", 6, "%"]] },
          ] },
          { name: "Face", x: 52, y: 33, parts: [
            { name: "Waxed Face", line: "Boiled oil and beeswax. Blades skid.", gives: [["Stopped by the shield", 3, "%"]] },
          ] },
          { name: "Engraving", x: 60.5, y: 60, parts: [
            { name: "Warding Script", line: "Old words for a closed door.", gives: [["Guard", 4, ""], ["Guard recovery", 1.5, "/s"]] },
          ] },
        ],
      },
    ],
  },
}
