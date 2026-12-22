import type { NextConfig } from "next"
import path from "path"

/** `npm run build:pages` sets PAGES and writes a static copy to out/ for GitHub Pages. */
const pages = process.env.PAGES === "1"
const staticHost: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  trailingSlash: true,
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
}

const nextConfig: NextConfig = {
  ...(pages ? staticHost : {}),
  agentRules: false,
  turbopack: {
    root: path.join(process.cwd()),
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  /** Addresses from the earlier site, sent to where that content lives now. */
  ...(pages ? {} : { redirects: async () => {
    return [
      { source: "/account", destination: "/tuffie", permanent: true },
      { source: "/login", destination: "/tuffie", permanent: true },
      { source: "/tuffie/:rest+", destination: "/tuffie", permanent: true },
      { source: "/shop/:rest*", destination: "/tuffie", permanent: true },
      { source: "/wall", destination: "/inbox", permanent: true },
      { source: "/desk", destination: "/roadmap", permanent: true },
    ]
  } }),
}

export default nextConfig
