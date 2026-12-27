import { asset } from "./asset"

/** Static hosting has no image optimiser, so next/image serves the file from public/ as it is. */
export default function staticLoader({ src }: { src: string }) {
  return asset(src)
}
