/**
 * The sales side of each game page, in the order a store page sells: what it is in one line,
 * three or four features shown with real footage, how you grow, and where it stands. Every line
 * is taken from the game's own design notes or builds.
 */

export type Media = { kind: "loop"; src: string } | { kind: "image"; src: string; alt: string }

export type Pitch = {
  id: string
  /** One sentence for a stranger. */
  hook: string
  features: { title: string; text: string; media: Media }[]
  grow: { title: string; text: string }[]
  glance: { label: string; value: string }[]
  play?: { href: string; label: string }
  /** Base path of the game's trailer: `${trailer}.av1.mp4`, `.mp4`, `.webp`. */
  trailer?: string
  trailerLength?: string
}

export const pitches: Pitch[] = [
  {
    id: "unremembered",
    hook: "An HD-2D action RPG about a man who washes up with no memory, in a land where names can be taken.",
    features: [
      {
        title: "Cut, guard, read the body",
        text: "Light and heavy cuts, timing, and the enemy in front of you. Fox's Mark is light, light, heavy. A level cut at the neck takes the head.",
        media: { kind: "loop", src: "/media/loops/unremembered" },
      },
      {
        title: "A world that takes names",
        text: "In Vael a name can be taken from you, and so can everything attached to it. Ash wakes on a night shore with a sword he does not remember owning.",
        media: { kind: "image", src: "/media/unremembered-title.jpg", alt: "The Unremembered title screen: lanterns over a dark shore under a full moon" },
      },
      {
        title: "Twelve painted panels before the first swing",
        text: "It opens on Once Upon a Crate: a resistance cell, a stolen register, a memory wipe called Stage Four, and the sea giving back what the Order had written off.",
        media: { kind: "image", src: "/media/comic/crate-05.jpg", alt: "A painted panel: the resistance cell is raided and the papers burn" },
      },
      {
        title: "A home for the erased",
        text: "With Kettle, Ash builds a hidden camp for people the registers have erased. Later, a feast in rooms you built, with fish you caught and pets you trained.",
        media: { kind: "image", src: "/media/unremembered-combat.jpg", alt: "Ash on the road out of Reedwake, the combat HUD on screen" },
      },
    ],
    grow: [
      { title: "Learn the fight", text: "From single cuts to Fox's Mark and the bow." },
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
    trailer: "/media/film/unremembered-teaser",
    trailerLength: "0:14",
  },
  {
    id: "hnt",
    hook: "A father and son beat their way through one night of debt, therapy invoices and a mayor with a clipboard. Bring a second player.",
    features: [
      {
        title: "Couch co-op, or host and join",
        text: "Play the Father or the Son solo, share the couch, or host a game and let a friend join online.",
        media: { kind: "loop", src: "/media/loops/hnt" },
      },
      {
        title: "Fourteen maps in one night",
        text: "Dock Street, the Intake Lot, the Fire Escapes, Group Circle, Neon Exchange, City Hall, Copay Orchard and on to the Processing Floor.",
        media: { kind: "image", src: "/media/hnt-street.jpg", alt: "HnT: the Father and Son on a neon street" },
      },
      {
        title: "A film between every act",
        text: "Story films sit between the acts. It opens on Raven Wharf, three nights ago, with the clinic lights still on.",
        media: { kind: "image", src: "/media/hnt-hideout.jpg", alt: "HnT: the hideout, three nights ago" },
      },
    ],
    grow: [
      { title: "File the evidence", text: "Collect coping evidence and file it in blood. The Son keeps his tutoring license, the Father keeps the fridge." },
      { title: "Map by map", text: "Fourteen maps from Dock Street to the Processing Floor." },
      { title: "Two players", text: "Solo, couch, or host and join." },
    ],
    glance: [
      { label: "Status", value: "Playable build" },
      { label: "Platform", value: "PC" },
      { label: "Engine", value: "Godot 4.7" },
      { label: "Players", value: "1–2, couch or online" },
      { label: "Release", value: "Trailer next, then a demo" },
    ],
    trailer: "/media/film/hnt-teaser",
    trailerLength: "0:12",
  },
  {
    id: "overlev",
    hook: "You are a pawn that fell off the board. Survive the night in Kista while the chess pieces hunt you, and take the King.",
    features: [
      {
        title: "Chess pieces as a horde",
        text: "Rooks hunt in straight lines, knights jump in L-shapes. Learn how each one moves, or get taken.",
        media: { kind: "loop", src: "/media/loops/overlev-swarm" },
      },
      {
        title: "Six zones of Kista after midnight",
        text: "Kista City, Tunnelbanan, Körsbärsdalen, Kyrkogården, Industrin, and H2O-Core, where the King is still broadcasting.",
        media: { kind: "image", src: "/media/loops/overlev.webp", alt: "Överlev: the pawn in the dark, rain and enemies around it" },
      },
      {
        title: "A camp and a codex between runs",
        text: "Survive the night, grow stronger, and build up the camp and the codex between runs.",
        media: { kind: "loop", src: "/media/loops/overlev" },
      },
    ],
    grow: [
      { title: "Read the pieces", text: "Every enemy moves like its chess piece. Knowing them is the first upgrade." },
      { title: "Grow stronger", text: "Level up during the night and build the camp between runs." },
      { title: "Take the King", text: "Six zones end in H2O-Core." },
    ],
    glance: [
      { label: "Status", value: "New, December 2026" },
      { label: "Platform", value: "Browser" },
      { label: "Made with", value: "Instinct" },
      { label: "Language", value: "Swedish" },
      { label: "Release", value: "Public play link next" },
    ],
    trailer: "/media/film/overlev-teaser",
    trailerLength: "0:16",
  },
  {
    id: "core",
    hook: "A drop of water, a broken station and a swarm. Choose your form and play it in the browser now.",
    features: [
      {
        title: "Choose your form",
        text: "Pure Drop, Emberkin, Voidwalker, Runebearer, Eye-bound or Spectre. A.I.D.A. awakens.",
        media: { kind: "image", src: "/media/waterdrop-forms.jpg", alt: "The Choose Your Form screen with six forms" },
      },
      {
        title: "Six weapons, seven enemies, two bosses",
        text: "The first weapon is a rib snapped off the station. Everything else you earn in the swarm.",
        media: { kind: "loop", src: "/media/loops/pixi" },
      },
      {
        title: "A camp and a skill tree",
        text: "Between runs the camp is still there, and the skill tree keeps what you learned.",
        media: { kind: "image", src: "/media/waterdrop/poster.webp", alt: "Waterdrop Survivor key art: the drop with a revolver and a cigar" },
      },
    ],
    grow: [
      { title: "Pick a form", text: "Six forms, each with its own start." },
      { title: "Level in the swarm", text: "Cards on level-up, weapons and bosses." },
      { title: "Back to camp", text: "Spend what you brought home on the skill tree." },
    ],
    glance: [
      { label: "Status", value: "Playable in the browser" },
      { label: "Platform", value: "Browser, desktop" },
      { label: "Made with", value: "React and PixiJS" },
      { label: "Price", value: "Free" },
    ],
    play: { href: "https://rebelyouthz.github.io/waterdroppixi-2026-10-02/", label: "Play in your browser" },
    trailer: "/media/film/waterdrop-teaser",
    trailerLength: "0:16",
  },
]

export const getPitch = (id: string) => pitches.find((p) => p.id === id)
