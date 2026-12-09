import type { NextConfig } from "next"
import path from "path"

const nextConfig: NextConfig = {
  agentRules: false,
  turbopack: {
    root: path.join(process.cwd()),
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  /** Addresses from the earlier site, sent to where that content lives now. */
  async redirects() {
    return [
      { source: "/account", destination: "/tuffie", permanent: true },
      { source: "/login", destination: "/tuffie", permanent: true },
      { source: "/tuffie/:rest+", destination: "/tuffie", permanent: true },
      { source: "/shop/:rest*", destination: "/tuffie", permanent: true },
      { source: "/wall", destination: "/inbox", permanent: true },
      { source: "/desk", destination: "/roadmap", permanent: true },
    ]
  },
}

export default nextConfig
