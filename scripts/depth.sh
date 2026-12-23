# The menus and story pictures of the game pages, from captures.
# Usage: scripts/depth.sh <list>, where each line is: <source> <game>/<name> [seconds into a film]
# Writes public/media/depth/<game>/<name>.webp (1600 wide) and -s.webp (800 wide).
out=$(dirname "$0")/../public/media/depth
one() {
  mkdir -p "$out/$(dirname "$2")"
  ffmpeg -v error -y ${3:+-ss $3} -i "$1" -frames:v 1 -vf "scale='min(1600,iw)':-2:flags=lanczos" -c:v libwebp -quality 84 -compression_level 6 -preset picture "$out/$2.webp" </dev/null
  ffmpeg -v error -y ${3:+-ss $3} -i "$1" -frames:v 1 -vf "scale=800:-2:flags=lanczos" -c:v libwebp -quality 80 -compression_level 6 -preset picture "$out/$2-s.webp" </dev/null
}
export -f one; export out
grep -v '^#' "$1" | xargs -P 3 -L 1 bash -c 'one "$@"' _
