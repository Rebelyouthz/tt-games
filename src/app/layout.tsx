import { asset } from "@/lib/asset"
import type { Metadata, Viewport } from "next"
import { Fraunces, Geist, Geist_Mono } from "next/font/google"
import type { ReactNode } from "react"
import { Shell } from "@/components/shell"
import "./globals.css"

// Fraunces: a variable "Old Style soft" serif with optical size, SOFT and WONK
// axes, used for every display line. Geist for text, Geist Mono for labels.
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT", "WONK"],
  variable: "--font-fraunces",
  display: "swap",
})
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "TT Games — TimmieTooth Games", template: "%s — TT Games" },
  description:
    "TimmieTooth Games: Zero Point: Recalled, Abyssal Slime, Unremembered, Waterdrop Survivor, HnT and Överlev. Trailers, roadmaps, alpha access and a Tuffie of your own.",
  openGraph: {
    title: "TT Games — TimmieTooth Games",
    description: "Forgotten heroes, furious families and one very small drop.",
    images: [{ url: asset("/media/film/zero-point-trailer.webp"), width: 1920, height: 1080 }],
    type: "website",
  },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = {
  themeColor: "#0b0908",
  colorScheme: "dark",
}

// Runs before paint: hide the intro curtain if it already played this session.
const introScript = `try{if(sessionStorage.getItem("tt-intro")==="1")document.documentElement.dataset.intro="seen";var m=localStorage.getItem("tt-motion");document.documentElement.dataset.motion=m==="paused"||(!m&&matchMedia("(prefers-reduced-motion: reduce)").matches)?"paused":"on"}catch(e){}`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
