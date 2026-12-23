#!/usr/bin/env bash
# Builds TT Games' own films from captured footage, comic panels and the
# title cards rendered by cards.cjs:
#   public/media/loops/<game>.{av1.mp4,mp4,webp}  seamless muted hero loops
#   public/media/film/reel.*                      ~50 s studio reel
#   public/media/film/crate.*                     "Once Upon a Crate" motion comic
# Every film ships as AV1 (10-bit, smaller, no banding in dark gradients) with
# an H.264 fallback and a WebP poster.
#
# Usage: scripts/reel/build.sh <cardsDir> <overlevCapture.webm> [workDir]
#        ONLY=crate scripts/reel/build.sh <cardsDir> - <workDir>   (one part: loops, reel, crate)
# Needs ffmpeg with libsvtav1, libx264 and libwebp.
set -euo pipefail

ROOT=$(cd "$(dirname "$0")/../.." && pwd)
CARDS=${1:?cards dir from cards.cjs}
OVERLEV=${2:-}
WORK=${3:-$(mktemp -d)}
MEDIA=$ROOT/public/media
LOOPS=$MEDIA/loops
FILM=$MEDIA/film
FPS=30
mkdir -p "$LOOPS" "$FILM" "$WORK"

ff() { ffmpeg -hide_banner -v error -y "$@"; }
# Near-lossless intermediate so the final encodes only lose quality once.
mid() { ff "$@" -an -c:v libx264 -preset veryfast -crf 6 -pix_fmt yuv420p -r $FPS; }
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
calc() { awk "BEGIN{printf \"%.3f\", $1}"; }
want() { [[ -z "${ONLY:-}" || ",$ONLY," == *",$1,"* ]]; }

# deliver <in> <outBase> <av1Crf> <x264Crf> [posterSeconds]
deliver() {
  ff -i "$1" -an -c:v libsvtav1 -preset 4 -crf "$3" -g 240 -pix_fmt yuv420p10le \
     -svtav1-params tune=0:enable-overlays=1:film-grain=0 -movflags +faststart "$2.av1.mp4"
  ff -i "$1" -an -c:v libx264 -preset slow -crf "$4" -profile:v high -level 4.1 \
     -pix_fmt yuv420p -movflags +faststart "$2.mp4"
  ff -ss "${5:-0.4}" -i "$1" -frames:v 1 -c:v libwebp -quality 78 "$2.webp"
}

# loopify <in> <out> <fadeSeconds>: crossfade the tail into the head so the
# last frame lands exactly on the first one (seamless <video loop>).
loopify() {
  local L X; L=$(dur "$1"); X=$3
  mid -i "$1" -filter_complex \
    "[0]split[a][b];[a]trim=start=$X,setpts=PTS-STARTPTS[a1];[b]trim=0:$X,setpts=PTS-STARTPTS[b1];[a1][b1]xfade=transition=fade:duration=$X:offset=$(calc "$L-2*$X")" \
    "$2"
}

# cover <w> <h>: scale to cover and centre-crop
cover() { echo "scale=$1:$2:force_original_aspect_ratio=increase:flags=lanczos,crop=$1:$2,setsar=1,fps=$FPS"; }

if want loops || want reel; then
[[ -f "$OVERLEV" ]] || { echo "ÖVERLEV capture (webm) needed for loops and reel" >&2; exit 1; }
echo "▸ source cuts"
mid -ss 2.2 -t 5.5 -i "$MEDIA/unremembered-highlight.mp4" -vf "$(cover 1920 1080)" "$WORK/unremembered.mp4"
mid -ss 0   -t 5.8 -i "$MEDIA/hnt-highlight.mp4"          -vf "$(cover 1920 1080)" "$WORK/hnt.mp4"
mid -ss 0   -t 7.4 -i "$MEDIA/remnant-highlight.mp4"      -vf "$(cover 1920 1080)" "$WORK/remnant.mp4"
mid -ss 3.6 -t 8.0 -i "$OVERLEV"                          -vf "$(cover 1920 1080)" "$WORK/overlev.mp4"

fi

if want loops; then
echo "▸ hero loops"
for g in unremembered hnt remnant overlev; do
  mid -i "$WORK/$g.mp4" -vf "scale=1280:720:flags=lanczos" "$WORK/$g-720.mp4"
  loopify "$WORK/$g-720.mp4" "$WORK/$g-loop.mp4" 0.8
  deliver "$WORK/$g-loop.mp4" "$LOOPS/$g" 36 25
done
fi

# kb <image> <out> <seconds> <z0> <z1> <fx0> <fy0> <fx1> <fy1>
# Ken Burns: upscale 4x first so zoompan's integer crop steps are sub-pixel
# in the output (no jitter), crop to 16:9 at the focus band, then zoom/drift.
kb() {
  local img=$1 out=$2 s=$3 z0=$4 z1=$5 fx0=$6 fy0=$7 fx1=$8 fy1=$9 n
  n=$(calc "$s*$FPS" | cut -d. -f1)
  mid -i "$img" -filter_complex \
    "[0]scale=7680:4320:force_original_aspect_ratio=increase:flags=lanczos,crop=7680:4320:(iw-7680)/2:(ih-4320)*$fy0,\
zoompan=z='$z0+($z1-$z0)*on/$n':x='(iw-iw/zoom)*($fx0+($fx1-$fx0)*on/$n)':y='(ih-ih/zoom)*($fy0+($fy1-$fy0)*on/$n)':d=$n:s=1920x1080:fps=$FPS,setsar=1" \
    -t "$s" "$out"
}

# card <footage> <card.png> <out> <cardIn> <cardOut>: lower-third title over footage
card() {
  mid -i "$1" -loop 1 -i "$2" -filter_complex \
    "[1]format=rgba,fade=in:st=$4:d=0.6:alpha=1,fade=out:st=$5:d=0.7:alpha=1[c];[0][c]overlay=shortest=1" "$3"
}

if want reel; then
echo "▸ reel segments"
kb "$CARDS/logo.png"      "$WORK/r00.mp4" 3.4 1.00 1.06 0.5 0.5 0.5 0.5
card "$WORK/unremembered.mp4" "$CARDS/t-unremembered.png" "$WORK/r01.mp4" 0.3 3.6
card "$WORK/hnt.mp4"          "$CARDS/t-hnt.png"          "$WORK/r02.mp4" 0.3 3.4
kb "$CARDS/wd-origin.png" "$WORK/r03.mp4" 4.2 1.00 1.05 0.5 0.4 0.5 0.6
kb "$MEDIA/waterdrop-forms.jpg" "$WORK/wd-forms.mp4" 4.6 1.08 1.00 0.5 0.5 0.5 0.5
card "$WORK/wd-forms.mp4"     "$CARDS/t-waterdrop.png"    "$WORK/r04.mp4" 0.2 3.6
card "$WORK/remnant.mp4"      "$CARDS/t-remnant.png"      "$WORK/r05.mp4" 0.3 4.0
card "$WORK/overlev.mp4"      "$CARDS/t-overlev.png"      "$WORK/r06.mp4" 0.3 4.0
kb "$CARDS/outro.png"     "$WORK/r07.mp4" 4.0 1.05 1.00 0.5 0.5 0.5 0.5
fi

# chain <out> <fade> <transition list> <inputs...>: xfade every input into the next
chain() {
  local out=$1 X=$2 trans=$3; shift 3
  local args=() fc="" prev="0:v" off=0 i=0 t
  IFS=, read -ra T <<< "$trans"
  for f in "$@"; do args+=(-i "$f"); done
  for f in "$@"; do
    if (( i > 0 )); then
      t=${T[$(( (i-1) % ${#T[@]} ))]}
      fc+="[$prev][$i:v]xfade=transition=$t:duration=$X:offset=$off[x$i];"
      prev="x$i"
    fi
    off=$(calc "$off+$(dur "$f")-$X"); i=$((i+1))
  done
  mid "${args[@]}" -filter_complex "${fc%;}" -map "[$prev]" "$out"
}

if want reel; then
echo "▸ reel"
chain "$WORK/reel.mp4" 0.7 "fadeblack,fade,fadeblack,fade,fadeblack,fade,fadeblack" \
  "$WORK"/r0{0,1,2,3,4,5,6,7}.mp4
mid -i "$WORK/reel.mp4" -vf "fade=in:d=0.6,fade=out:st=$(calc "$(dur "$WORK/reel.mp4")-0.8"):d=0.8" "$WORK/reel-f.mp4"
# poster: HnT hideout after its title card has cleared (the player draws its own title)
deliver "$WORK/reel-f.mp4" "$FILM/reel" 32 21 12.1
fi

if want crate; then

echo "▸ motion comic"
# panel focus: z0 z1 fx0 fy0 fx1 fy1 and which subtitle (0 = none)
P=(
  "1.00 1.10 0.30 0.50 0.55 0.45 1"
  "1.10 1.00 0.25 0.35 0.45 0.40 2"
  "1.00 1.12 0.50 0.20 0.45 0.30 3"
  "1.08 1.00 0.40 0.25 0.60 0.35 4"
  "1.00 1.10 0.20 0.45 0.35 0.55 0"
  "1.12 1.00 0.50 0.30 0.50 0.45 0"
  "1.00 1.10 0.55 0.40 0.40 0.35 5"
  "1.08 1.00 0.70 0.25 0.50 0.40 6"
  "1.00 1.12 0.60 0.50 0.50 0.40 0"
  "1.10 1.00 0.35 0.55 0.50 0.45 0"
  "1.00 1.08 0.45 0.45 0.55 0.40 7"
  "1.12 1.00 0.40 0.60 0.50 0.50 8"
)
kb "$CARDS/crate-title.png" "$WORK/c00.mp4" 3.6 1.00 1.04 0.5 0.5 0.5 0.5
for i in "${!P[@]}"; do
  read -r z0 z1 fx0 fy0 fx1 fy1 sub <<< "${P[$i]}"
  n=$(printf %02d $((i+1)))
  kb "$MEDIA/comic/crate-$n.jpg" "$WORK/cp$n.mp4" 4.0 "$z0" "$z1" "$fx0" "$fy0" "$fx1" "$fy1"
  if (( sub > 0 )); then
    card "$WORK/cp$n.mp4" "$CARDS/sub-$sub.png" "$WORK/c$n.mp4" 0.7 3.0
  else
    cp "$WORK/cp$n.mp4" "$WORK/c$n.mp4"
  fi
done
kb "$CARDS/logo-crate.png" "$WORK/c13.mp4" 3.2 1.04 1.00 0.5 0.5 0.5 0.5
chain "$WORK/crate.mp4" 0.8 "fade" "$WORK"/c{00,01,02,03,04,05,06,07,08,09,10,11,12,13}.mp4
mid -i "$WORK/crate.mp4" -vf "fade=in:d=0.8,fade=out:st=$(calc "$(dur "$WORK/crate.mp4")-1"):d=1" "$WORK/crate-f.mp4"
# poster: panel 5, the burning archive, no subtitle on it
deliver "$WORK/crate-f.mp4" "$FILM/crate" 34 22 17.4
fi

echo "▸ done"
ls -la "$LOOPS" "$FILM"
