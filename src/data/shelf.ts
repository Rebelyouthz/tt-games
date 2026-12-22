export type ShelfTitle = {
  id: string
  title: string
  href: string | null
  blurb: string
  passes: string[]
}

export const shelf: ShelfTitle[] = [
  {
    id: "unremembered",
    title: "Unremembered",
    href: "/games/unremembered",
    blurb: "One game. The working title on disk was Conspiracy Of Everything; on GitHub it is unremembered.",
    passes: ["Godot 4.7 project, private", "Opening comic: Once Upon a Crate"],
  },
  {
    id: "hnt",
    title: "HnT",
    href: "/games/hnt",
    blurb: "Father and Son, one title, fourteen maps and a film between every act.",
    passes: ["Godot 4.7 project"],
  },
  {
    id: "waterdrop",
    title: "Waterdrop Survivor",
    href: "/games/waterdrop",
    blurb: "One drop, built again and again: Three.js, React canvas, PixiJS, Godot and Base44. Every pass is on one page.",
    passes: [
      "WaterDropSurvivor-Webbsite, the February phone alpha",
      "RasmusVersion, Sandbox 2.0",
      "Emegent-waterdrop-2d, wd2d, wd2d2, wd2d2New",
      "wd2d2Pixi and the Space edition",
      "waterdroppixi-september, waterdroppixi-2026-10-02",
      "waterdrop-survivor-v4, the native blueprint",
    ],
  },
  {
    id: "remnant",
    title: "Remnant",
    href: "/games/waterdrop#remnant",
    blurb: "The newest Waterdrop edition. Rain, a green-lit camp and Chapter 2: Echoes of the Crash.",
    passes: ["Browser build, Base44"],
  },
  {
    id: "zero-point",
    title: "Zero Point: Recalled",
    href: "/games/zero-point",
    blurb: "A mother steps out of a time capsule by Stonehenge, a lifetime late. Three maps, a camp and a 65-skill Memory Weave.",
    passes: ["Three.js build, WebGL 2"],
  },
  {
    id: "abyssal-slime",
    title: "Abyssal Slime",
    href: "/games/abyssal-slime",
    blurb: "A lab slime with a gun falls three kilometres down a mine with a saw for a ceiling.",
    passes: ["PixiJS build"],
  },
  {
    id: "overlev",
    title: "Överlev",
    href: "/games/overlev",
    blurb: "TimmieTooth × Instinct. A pawn that fell off the board, six zones of Kista, and a King in H2O-Core.",
    passes: ["Canvas build, one HTML file"],
  },
  {
    id: "covenant",
    title: "Covenant Abyss",
    href: null,
    blurb: "A separate PixiJS v8 survivor. The readme calls it twin-stick, with a camp and a defend mode. No still yet.",
    passes: ["Local project"],
  },
]

export type AppEntry = {
  slug: string
  title: string
  status: string
  where: string
  body: string[]
}

export const apps: AppEntry[] = [
  {
    slug: "ai-detector",
    title: "AI Slop Detector",
    status: "Local project",
    where: "ai-slop-detector",
    body: [
      "The readme calls it an evidence-based short-video scanner for YouTube, Instagram, TikTok, X and uploaded clips.",
      "The report does not show an AI probability. The outcomes it names are AI indicators detected, no clear AI indicators, inconclusive, AI use disclosed, or verified AI provenance.",
      "A negative inspection cannot certify that a clip came from a camera.",
    ],
  },
  {
    slug: "mivibe",
    title: "MiVibe",
    status: "GitHub",
    where: "github.com/Rebelyouthz/MiVibe",
    body: [
      "The GitHub description calls it a social platform for AI vibe coding, built with Expo and Supabase.",
      "The readme calls it a personal project, not for sale, and names Vite and React for the web build.",
    ],
  },
  {
    slug: "favorite-game-seeker",
    title: "Favorite Game Seeker",
    status: "GitHub",
    where: "github.com/Rebelyouthz/favorite-game-seeker",
    body: ["The repository description says it discovers games similar to the ones you already like."],
  },
  {
    slug: "the-maker",
    title: "The Maker",
    status: "GitHub",
    where: "github.com/Rebelyouthz/The-maker-",
    body: ["The GitHub description is one word: App. More when there is something to show."],
  },
]
