#!/usr/bin/env bash
# Writes a 560 px wide copy of every film and loop still, so a tab the size of a stamp does not
# load a 1080p picture. Usage: scripts/reel/thumbs.sh
set -euo pipefail
cd "$(dirname "$0")/../../public/media"
for f in film/*.webp loops/*.webp; do
  case $f in *-s.webp) continue ;; esac
  ffmpeg -hide_banner -v error -y -i "$f" -vf scale=560:-2:flags=lanczos -c:v libwebp -quality 74 "${f%.webp}-s.webp"
done
