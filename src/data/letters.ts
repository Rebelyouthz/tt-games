/**
 * Studio letters: the inbox for anyone with a Tuffie. Each update of the site can add one;
 * what a visitor has read is remembered in their browser. Newest first.
 */

export type Letter = {
  id: string
  date: string
  title: string
  /** Short line shown in the list. */
  teaser: string
  body: string[]
  link?: { href: string; label: string }
}

export const letters: Letter[] = [
  {
    id: "two-apps-are-open",
    date: "2026-12-27",
    title: "Two of the apps are open",
    teaser: "Weigh something on your phone, or be a pirate on camera. Your account is the key.",
    body: [
      "Gungvågen and Skepnad run straight in the browser, so nobody has to wait for them. Press Open the app and go. Gungvågen speaks English now, and Swedish if you ask it. Skepnad speaks Swedish.",
      "Clipper, Spright and The Maker open together with studio sign-in. Put them on your list until then. AI Slop Detector is still being built.",
      "There is also a page that says what this site keeps and what it does not, and how to make it all go away.",
    ],
    link: { href: "/apps", label: "Open one" },
  },
  {
    id: "the-post-goes-both-ways",
    date: "2026-12-23",
    title: "The post goes both ways now",
    teaser: "Write to the studio, take the apps for a spin, and send your Tuffie out into the games.",
    body: [
      "There is a second tab in here: To the studio. Ideas, bugs, a question about a job. Your Tuffie carries it, and the answer comes back to the same place. On the wall, the studio answers right under your note.",
      "The game pages got deeper. Read the story, turn the whole skill tree and build your own, look through the menus, and fit weapons on the mod bench in Zero Point and Unremembered. The parts are the ones in the games.",
      "The tools the studio built on the side have their own shelf: Clipper, Spright, Gungvågen, Skepnad, AI Slop Detector and The Maker. Every one can be tried on its page.",
      "And your Tuffie can go out. Pick a game, pick how long, and it comes home with a postcard and something in its pocket. There are eighteen things to find.",
    ],
    link: { href: "/apps", label: "See the apps" },
  },
  {
    id: "tuffie-moves-in",
    date: "2026-12-22",
    title: "Your Tuffie has moved in",
    teaser: "It eats, it sulks, it wears hats. And there are six gems hidden on the site.",
    body: [
      "Your Tuffie has a room now. Feed it, rub the soot off, put it to bed, and play Gold Rain with it when it is bored. Nothing bad happens if you stay away. It only looks at you.",
      "Every game page hides one red gem from the TT mark. Visit the page, watch the trailer and find the gem, and the game gives your Tuffie something to wear.",
      "Zero Point: Recalled and Abyssal Slime have new trailers, filmed in the versions of this week. They stand in a rack on the front page. Pull one out.",
    ],
    link: { href: "/tuffie", label: "Go home to it" },
  },
  {
    id: "two-more-worlds",
    date: "2026-12-22",
    title: "Two more worlds, and a locked door",
    teaser: "Zero Point: Recalled and Abyssal Slime are on the shelf, and every game has a proper trailer.",
    body: [
      "Zero Point: Recalled is about a mother who told her daughter she would be gone for nine minutes. Abyssal Slime is about a slime that falls three kilometres. Both can be played from start to finish.",
      "Every game now has one trailer, cut from the builds, with sound. Press a chapter under the film and it jumps there.",
      "The builds themselves are behind a door now. Test rounds are for accounts: open a game, ask for alpha or beta, and your Tuffie stands in line for you.",
    ],
    link: { href: "/games", label: "See the shelf" },
  },
  {
    id: "site-rebuilt",
    date: "2026-12-09",
    title: "A new home for the games",
    teaser: "The studio site was rebuilt from the ground up, and your Tuffie lives here now.",
    body: [
      "Every game, every build of Waterdrop Survivor, the films and the roadmaps now live on one dark, molten site. Nothing from the earlier version was kept.",
      "The account is your Tuffie. It hatches from an egg and grows as you follow the games: wishlist one, like one, watch a trailer, read these letters. The rules are on its page.",
      "New letters land here when something ships. The header shows when one is waiting.",
    ],
    link: { href: "/tuffie", label: "Meet your Tuffie" },
  },
  {
    id: "overlev-up",
    date: "2026-12-09",
    title: "Överlev goes up",
    teaser: "TimmieTooth × Instinct: a pawn that fell off the board, six zones of Kista and a King in H2O-Core.",
    body: [
      "Överlev is a single-file canvas survivor made with Instinct. You are a pawn that fell off the board. Survive the night, build the camp and take the King.",
      "Six zones run from Kista City to H2O-Core, with a codex and a camp between runs.",
    ],
    link: { href: "/games/overlev", label: "See Överlev" },
  },
  {
    id: "remnant-ch2",
    date: "2026-11-11",
    title: "Remnant, Chapter 2: Echoes of the Crash",
    teaser: "The newest Waterdrop edition: rain, a green-lit camp and eight waves near the crash debris.",
    body: [
      "Remnant is the newest Waterdrop Survivor edition. Survive eight waves near the crash debris, then camp, rune tree and a resource run through the gate.",
      "A.I.D.A. asks for timber and stone. You chop, mine and carry it back.",
      "Next: Chapter 3, and a capture of the boss.",
    ],
    link: { href: "/games/waterdrop#remnant", label: "Remnant on the Waterdrop page" },
  },
  {
    id: "unr-ident",
    date: "2026-11-04",
    title: "The studio ident and the opening comic",
    teaser: "TT Games got its mark, and Unremembered got twelve painted panels before the first sword swing.",
    body: [
      "The TT Games ident is done: gold letters, a red channel and drops that keep moving. It opens every game now.",
      "Unremembered opens on Once Upon a Crate, a twelve-panel comic: a resistance cell, a stolen register, a memory wipe called Stage Four, and the sea giving back what the Order had written off.",
      "Next: the narrated intro onto the sea shore, the sword, the bag and the map, then the coastal forest.",
    ],
    link: { href: "/games/unremembered", label: "See Unremembered" },
  },
  {
    id: "hnt-maps",
    date: "2026-10-11",
    title: "HnT: fourteen maps and a film between every act",
    teaser: "Father and Son, one night, and a very personal invoice.",
    body: [
      "HnT reached fourteen maps, with a short film between every act. Co-op beat 'em up, couch or online.",
      "Next: a trailer, then a demo build link.",
    ],
    link: { href: "/games/hnt", label: "See HnT" },
  },
]
