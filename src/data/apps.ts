/** The studio's own tools. Everything said here is what the tool does today; `missing` is what it does not do yet. */
export type App = {
  slug: string
  title: string
  /** What it is, in one line. */
  line: string
  runs: string
  state: "Works" | "In progress"
  accent: string
  lead: string
  demo: string
  steps: [string, string][]
  facts: [string, string][]
  missing: string[]
  /** Runs in the browser and is up already: any account may open it. */
  open?: string
}

export const apps: App[] = [
  {
    slug: "clipper",
    title: "Clipper",
    line: "Paste a link, get vertical clips with captions.",
    runs: "Windows, on your own computer",
    state: "Works",
    accent: "oklch(0.72 0.17 40)",
    lead: "A long video goes in. Clipper writes down what is said, picks the moments worth posting, and cuts each one to a vertical clip with captions that follow the voice word by word.",
    demo: "Drag the frame. The phone shows the clip it would cut.",
    steps: [
      ["Paste the link", "It fetches the video and writes a transcript."],
      ["Pick a moment", "It suggests the best parts. You choose, or point out your own."],
      ["Set the frame", "The crop follows the face. Or split the picture in two, or blur the sides."],
      ["Take the clip", "An MP4 and a caption text, ready to post."],
    ],
    facts: [
      ["First clip", "About a minute"],
      ["Each change after that", "About ten seconds"],
      ["Layouts", "Crop, split, blur"],
    ],
    missing: ["It does not post for you."],
  },
  {
    slug: "spright",
    title: "Spright",
    line: "From one picture of a character to a finished sprite sheet.",
    runs: "Windows, opens in the browser",
    state: "Works",
    accent: "oklch(0.76 0.17 62)",
    lead: "Give Spright one picture and say what the character should do. It gets the strip drawn, cuts out every frame, clears the background, plants the feet on the ground and gives the hit its weight.",
    demo: "This is Father's spin kick from HnT. Turn the weight off and see what a kick loses.",
    steps: [
      ["Drop in a picture", "And write what must stay: the hat, the colour, the red headband."],
      ["Choose the move", "Attack, walk, hurt, in any of eight directions."],
      ["Let it cut", "Frames out, background gone, feet on one line."],
      ["Read the review", "It tells you when frames repeat, when the size drifts and when the edge is too hard."],
      ["Export", "A zip with the sheet and its timings."],
    ],
    facts: [
      ["Directions", "8"],
      ["Its own tests", "35 of 35 pass"],
      ["Cost", "Free by hand through an app you already have, or automatic with a monthly ceiling of 25 kr"],
    ],
    missing: ["Locking the character's looks between moves", "Drawing the directions in between by itself", "Sound", "Turning a film into sprites"],
  },
  {
    slug: "gungvagen",
    title: "Gungvågen",
    line: "Your phone, balanced on a battery, weighs a gram.",
    runs: "Any phone with a motion sensor",
    state: "Works",
    accent: "oklch(0.8 0.12 150)",
    lead: "Lay the phone on an AA battery and it becomes a seesaw. Put something small on the glass, the phone leans, and the motion sensor turns the lean into weight. A piece of copy paper teaches it what a gram is.",
    demo: "Try it here with a pretend phone. The lean and the shake are the ones the app is tested with.",
    steps: [
      ["Balance it", "Phone on the battery, on a table that stands still."],
      ["Tare", "It learns what empty feels like."],
      ["Calibrate", "Cut a 10 × 10 cm piece of copy paper. It weighs 0.80 g."],
      ["Weigh", "Lay the thing in the ring, always in the same place."],
    ],
    facts: [
      ["Fine", "0 to 1 g"],
      ["Coarse", "1 to 10 g"],
      ["How close", "About ±0.02 g when the table is still"],
      ["In the test", "0.37 g read as 0.367"],
    ],
    missing: ["It is a toy. Do not weigh medicine on it."],
    open: "/run/gungvagen/index.html",
  },
  {
    slug: "skepnad",
    title: "Skepnad",
    line: "Be somebody else on camera, live.",
    runs: "Chrome on a phone or computer",
    state: "Works",
    accent: "oklch(0.7 0.2 325)",
    lead: "A studio for your webcam. Turn into a dragon that opens its mouth when you do, stand on the moon, and sound like a pirate while you say it. It goes to OBS, Discord, a call or a recording.",
    demo: "Pick somebody to be. The pictures are from the app.",
    steps: [
      ["Start the camera", "Everything runs on your own device. No picture or sound is sent anywhere."],
      ["Choose a figure", "It copies your head, your eyes, your blinks and your mouth."],
      ["Choose a place and a voice", "A throne room, neon rain, the moon. A giant, a duck, a radio."],
      ["Go live, or record", "Send it on to OBS or Discord, or save the clip and share it."],
    ],
    facts: [
      ["Figures", "47"],
      ["Ready-made looks", "84"],
      ["Voices", "43"],
      ["Living places", "20"],
    ],
    missing: ["The app itself speaks Swedish only", "Streaming straight to YouTube or Twitch needs the computer version"],
    open: "https://rebelyouthz.github.io/skepnad/",
  },
  {
    slug: "ai-detector",
    title: "AI Slop Detector",
    line: "Is this clip made by a machine? It shows what it found.",
    runs: "Windows, a glass window on top of everything",
    state: "In progress",
    accent: "oklch(0.8 0.12 215)",
    lead: "Hold the glass over a clip on YouTube, Instagram, TikTok or X, or drop in a file. It looks for traces, writes down each one, and gives one of five answers. It never gives a percentage, because nobody can.",
    demo: "Five sample reports, one for each answer it can give.",
    steps: [
      ["Hold it over the clip", "The window is see-through and stays on top."],
      ["Let it look", "Papers that came with the file, what the poster says, the picture and the sound."],
      ["Read the evidence", "Every trace is listed, and so is everything it could not read."],
    ],
    facts: [
      ["Answers", "Five, never a percentage"],
      ["Looks at", "YouTube, Instagram, TikTok, X and your own files"],
      ["Finding nothing", "Does not prove a camera was there"],
    ],
    missing: ["It is being built. The window and the engine are designed, and the report on this page is a sample."],
  },
  {
    slug: "the-maker",
    title: "The Maker",
    line: "Spin for an idea, leave with a plan.",
    runs: "Any browser",
    state: "Works",
    accent: "oklch(0.83 0.13 90)",
    lead: "For the evening when you want to build something and do not know what. Spin the wheel, answer six questions, and it writes the plan down so a coding assistant can start.",
    demo: "Two of its wheels. Hold the half you like and spin the other.",
    steps: [
      ["Spin", "Or bring your own idea."],
      ["Six steps", "It asks one thing at a time. You can always go back."],
      ["Choose the tools", "It suggests an AI model and helpers that fit the idea."],
      ["Take the plan", "Copy it, save it as a zip, or send it to GitHub."],
    ],
    facts: [
      ["Kinds of project", "12"],
      ["Things to simulate", "10"],
      ["Keeps", "Your saved plans, in the browser"],
    ],
    missing: ["It plans. It does not build the thing for you."],
  },
]

export const getApp = (slug: string) => apps.find((a) => a.slug === slug)
