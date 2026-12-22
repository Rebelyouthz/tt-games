/** Folder the site is served from: "" normally, "/tt-games" on GitHub Pages (npm run build:pages). */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

/** Next prefixes links and its own files with the base path, but not plain src/href to public/. */
export const asset = (path: string) => (path.startsWith("/") ? `${basePath}${path}` : path)
