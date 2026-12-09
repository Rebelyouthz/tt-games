// Unremembered's opening comic and story art. Panel lines follow the intro
// script in the game's master plan (docs/design/18-master-roadmap.md §3).

export type Panel = { src: string; alt: string; who?: string; line?: string }

export const crate: Panel[] = [
  { src: "/media/comic/crate-01.jpg", alt: "Ash, Tamsin and Corvin over a table of wanted sketches and red string", who: "Narrator", line: "In Vael, a name could be taken from you. So could everything attached to it." },
  { src: "/media/comic/crate-02.jpg", alt: "Ash copies the register by candlelight while a courier waits by the canal", who: "Ash", line: "The names. The cells. All of it is in here." },
  { src: "/media/comic/crate-03.jpg", alt: "Armoured guards seize Ash on the rainy quay", who: "The prisoner", line: "Then make them see it." },
  { src: "/media/comic/crate-04.jpg", alt: "A masked commander leans over the stolen register", who: "Commander", line: "You opened a sealed ward. Stole the register. Who else has seen it?" },
  { src: "/media/comic/crate-05.jpg", alt: "The cell's hideout is raided; Tamsin burns the papers" },
  { src: "/media/comic/crate-06.jpg", alt: "Ash, Tamsin and Corvin are marched out past the burning archive" },
  { src: "/media/comic/crate-07.jpg", alt: "Strapped to a chair, Ash's memories are drawn out as ghostly light", who: "Official", line: "Execution leaves a story. Stage Four leaves nothing to tell." },
  { src: "/media/comic/crate-08.jpg", alt: "Prisoners in chains are led up the gangway in the rain", who: "Harbour guard", line: "Subject alive. Destination: the southern quarantine." },
  { src: "/media/comic/crate-09.jpg", alt: "Under a full moon Ash is thrown over the ship's rail" },
  { src: "/media/comic/crate-10.jpg", alt: "Bound at the wrists, Ash struggles in the black water as the ship sails on" },
  { src: "/media/comic/crate-11.jpg", alt: "Ash clings to a drifting crate", who: "Narrator", line: "By morning, the sea had returned something the Order had already written off." },
  { src: "/media/comic/crate-12.jpg", alt: "Ash lies on a beach at sunrise beside the broken crate", who: "Ash", line: "Where…?" },
]

export const storyArt: { src: string; alt: string; caption: string }[] = [
  { src: "/media/comic/p1.jpg", alt: "Lanterns rise over the rooftops of Vael at night", caption: "Vael, lantern night" },
  { src: "/media/comic/p2.jpg", alt: "A great bronze bell in its tower", caption: "The bell" },
  { src: "/media/comic/p3.jpg", alt: "A chained prisoner by candlelight, a tag on his necklace", caption: "The cells" },
  { src: "/media/comic/p4.jpg", alt: "Shelves of jars, each holding a glowing memory", caption: "Memory jars" },
  { src: "/media/comic/p5.jpg", alt: "A gull stands on a crate floating at sea", caption: "The crate at sea" },
  { src: "/media/comic/p6.jpg", alt: "A gull peers out between the crate's slats", caption: "Something inside" },
  { src: "/media/comic/p7.jpg", alt: "Ash lies in the grass beside the crate, butterflies around him", caption: "Ashore" },
  { src: "/media/comic/portrait-ash.jpg", alt: "Portrait of Ash, purple vest and a tag necklace", caption: "Ash" },
  { src: "/media/comic/portrait-wanted.jpg", alt: "A pencil wanted-sketch of Ash on torn parchment", caption: "Wanted" },
  { src: "/media/comic/flash-crate.jpg", alt: "Flashback: a crate on the sea floor in green light", caption: "Flashback: the crate" },
  { src: "/media/comic/flash-lantern.jpg", alt: "Flashback: a gloved hand sets a lantern in the snow", caption: "Flashback: the lantern" },
  { src: "/media/comic/flash-stamp.jpg", alt: "Flashback: a stamp comes down on Ash's register entry", caption: "Flashback: the stamp" },
  { src: "/media/comic/binding-1.jpg", alt: "Mordecai and Ash at a table with a glowing heart gem", caption: "Mordecai's lessons, I" },
  { src: "/media/comic/binding-2.jpg", alt: "Mordecai and Ash in the library", caption: "Mordecai's lessons, II" },
  { src: "/media/comic/binding-3.jpg", alt: "Mordecai opens an old book", caption: "Mordecai's lessons, III" },
  { src: "/media/comic/binding-4.jpg", alt: "Mordecai holds a flame in his palm", caption: "Mordecai's lessons, IV" },
  { src: "/media/comic/binding-5.jpg", alt: "Mordecai and Ash study a map", caption: "Mordecai's lessons, V" },
  { src: "/media/comic/binding-6.jpg", alt: "A shield rune burns between the standing stones", caption: "Mordecai's lessons, VI" },
]
