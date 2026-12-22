#!/usr/bin/env bash
# Cuts one seamless, silent hero loop from a capture: the tail fades into the head, so the last
# frame lands on the first one.
# Usage: scripts/reel/loop.sh <capture> <game> <start> <seconds>   -> public/media/loops/<game>.*
set -euo pipefail
SRC=$1 OUT=$(cd "$(dirname "$0")/../.." && pwd)/public/media/loops/$2 AT=$3 LEN=$4 FADE=0.8
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
ff() { ffmpeg -hide_banner -v error -y "$@"; }
cut=$(awk "BEGIN{print $LEN-$FADE}")
ff -ss "$AT" -t "$(awk "BEGIN{print $LEN+$FADE}")" -i "$SRC" -an -filter_complex "fps=30,scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:720,setsar=1,split[a][b];[a]trim=start=$FADE,setpts=PTS-STARTPTS[a1];[b]trim=0:$FADE,setpts=PTS-STARTPTS[b1];[a1][b1]xfade=transition=fade:duration=$FADE:offset=$cut" -c:v libx264 -preset veryfast -crf 6 -pix_fmt yuv420p "$WORK/m.mp4"
ff -i "$WORK/m.mp4" -c:v libx264 -preset slow -crf 25 -profile:v high -pix_fmt yuv420p -movflags +faststart "$OUT.mp4"
ff -i "$WORK/m.mp4" -c:v libsvtav1 -preset 5 -crf 38 -g 240 -pix_fmt yuv420p10le -svtav1-params tune=0 -movflags +faststart "$OUT.av1.mp4"
ff -i "$OUT.mp4" -frames:v 1 -c:v libwebp -quality 80 "$OUT.webp"
