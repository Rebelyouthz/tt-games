/** Vertical highlights cut by scripts/reel/shorts.cjs; each sits at /media/shorts/<id>.{av1.mp4,mp4,webp}. */
export type Short = { id: string; game: string; title: string; href: string }

export const shorts: Short[] = [
  { id: "unremembered", game: "unremembered", title: "Unremembered", href: "/games/unremembered" },
  { id: "hnt", game: "hnt", title: "HnT", href: "/games/hnt" },
  { id: "remnant", game: "remnant", title: "Remnant", href: "/games/waterdrop#remnant" },
  { id: "overlev", game: "overlev", title: "Överlev", href: "/games/overlev" },
  { id: "waterdrop", game: "core", title: "Waterdrop Survivor", href: "/games/waterdrop" },
]
