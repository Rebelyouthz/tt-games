"""Upright cuts for YouTube Shorts: the hook over the picture, the mark and the address under it.

Usage: CAP=<captures> GAMES=<repos> YOUTUBE=<out> python scripts/reel/shorts.py [game ...]
Uses the same music, sounds and beat grid as trailers.py.
"""
import json
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import trailers as film
from trailers_cut import SITE, shot, trailers

W, H, TOP = 1080, 1920, 330
PANEL = H - TOP
# Seconds at the end where the mark takes the screen.
OUTRO = 2.6

# name: (hook, second line, shots). `x` slides the upright window over the wide picture, 0 to 1.
shorts = {
    "zero-point": ("She said<br>nine minutes", "Zero Point: Recalled", [
        shot("zero2/ice.mp4", 0.05, 3, "fight"),
        shot("zero2/stonehenge.mp4", 0.1, 5, "fight"),
        shot("zero2/boss.mp4", 0.0, 7, "fight"),
        shot("zero2/ice.mp4", 5.2, 6, "fight"),
        shot("zero2/levelup0.mp4", 0.05, 4, "fight"),
        shot("zero2/desert.mp4", 0.3, 6, "final"),
        shot("zero2/boss.mp4", 9.4, 6, "final"),
        shot("zero2/ice.mp4", 12.4, 8, "final"),
    ]),
    "abyssal-slime": ("The ceiling<br>is a saw", "Abyssal Slime", [
        shot("slime2/bossmagma.mp4", 11.2, 5, "fight", x=0.45),
        shot("slime2/crystal.mp4", 0.2, 6, "fight", x=0.55),
        shot("slime2/dive.mp4", 3.6, 8, "fight", x=0.6),
        shot("slime2/levelup0.mp4", 0.1, 4, "fight"),
        shot("slime2/boss.mp4", 14.0, 8, "final", x=0.25),
        shot("slime2/bossmagma.mp4", 15.0, 10, "final"),
    ]),
    "hnt": ("Bring your<br>dad to work", "HnT", [
        shot("hnt/dock3.avi", 1.0, 5, "fight", own=0.5),
        shot("hnt/orchard.avi", 3.0, 4, "fight", own=0.5),
        shot("hnt/orchard.avi", 0.9, 4, "fight", own=0.5),
        shot("hnt/neon.avi", 3.5, 5, "fight", own=0.5),
        shot("hnt/hall.avi", 2.6, 3, "final", own=0.5),
        shot("hnt/dock3.avi", 3.6, 9, "final", own=0.5),
    ]),
}


def plates(name, hook, title, accent, tmp):
    js = tmp / "plates.cjs"
    logo = (film.ROOT / "public/brand/tt-logo.webp").as_uri()
    fonts = "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Geist+Mono:wght@500&display=block"
    css = f"""*{{margin:0}}body{{width:{W}px;height:{H}px;position:relative;color:#fff6e6;font-family:Fraunces;font-variation-settings:"opsz" 144,"SOFT" 30,"WONK" 1}}
    .h{{position:absolute;left:56px;top:74px;font-weight:780;font-size:122px;line-height:.88;letter-spacing:-.045em}}
    .m{{position:absolute;right:36px;top:92px;width:290px}}
    .g{{position:absolute;inset:auto 0 0;height:760px;background:linear-gradient(0deg,#070504f7 22%,#070504b8 48%,#07050400)}}
    .n{{position:absolute;left:56px;bottom:452px;font-style:italic;font-weight:460;font-size:60px;letter-spacing:-.02em;color:{accent};text-shadow:0 3px 24px #000}}
    .w{{position:absolute;left:56px;bottom:366px;font:500 33px "Geist Mono";color:#160d06;background:{accent};padding:12px 26px 14px;clip-path:polygon(14px 0,100% 0,calc(100% - 14px) 100%,0 100%)}}
    .s{{position:absolute;inset:0;background:#070504e0}}.e{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:56px;padding-bottom:160px}}.e img{{width:820px}}.e .w,.e .n{{position:static}}"""
    page = {"frame": f'<div style="position:absolute;inset:0 0 auto;height:{TOP}px;background:#090706"></div><p class=h>{hook}</p><img class=m src="{logo}"><div class=g></div><p class=n>{title}</p><p class=w>{SITE}</p>',
            "outro": f'<div class=s></div><div class=e><img src="{logo}"><p class=n>{title}</p><p class=w>{SITE}</p></div>'}
    (tmp / "p.json").write_text(json.dumps(page))
    for k, body in page.items():
        (tmp / f"{k}.html").write_text(f'<!doctype html><meta charset="utf-8"><link href="{fonts}" rel="stylesheet"><style>{css}</style>{body}')
    js.write_text("""const { chromium } = require("playwright");(async()=>{const d=process.argv[2],b=await chromium.launch(),p=await b.newPage({viewport:{width:%d,height:%d}});
for(const k of ["frame","outro"]){await p.goto("file://"+d+"/"+k+".html",{waitUntil:"networkidle"});
const n=await p.evaluate(async()=>{const f=await Promise.all(['780 122px Fraunces','italic 460 60px Fraunces','500 33px "Geist Mono"'].map((x)=>document.fonts.load(x)));await document.fonts.ready;return f.map((x)=>x.length)});
if(n.includes(0)) throw new Error("the display fonts did not load");await p.screenshot({path:d+"/"+k+".png",omitBackground:true})}await b.close()})()""" % (W, H))
    film.run("node", js, tmp)


def cut(s, i, tmp):
    out = tmp / f"s{i:02d}.mp4"
    wide = round(1080 * W / PANEL / 2) * 2
    x = round((1920 - wide) * s.get("x", 0.5))
    vf = (f"scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,crop={wide}:1080:{x}:0,scale={W}:{PANEL}:flags=lanczos,fps={film.FPS},"
          f"scale=w='2*round({W // 2}*(1+0.07*exp(-9*t)))':h=-2:eval=frame,crop={W}:{PANEL},pad={W}:{H}:0:{TOP}:0x090706,setsar=1,format=yuv420p")
    film.ff("-ss", s["start"], "-t", s["frames"] / film.FPS + 0.4, "-i", film.source(s["src"]), "-an", "-vf", vf, "-frames:v", s["frames"], "-r", film.FPS, "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", out)
    return out


def make(name):
    hook, title, shots = shorts[name]
    t = trailers[name]
    beat = 60 / t["bpm"]
    tmp = Path(tempfile.mkdtemp(prefix=f"short-{name}-"))
    shots = [dict(s) for s in shots]
    at = 0.0
    for s in shots:
        s["at"] = at
        s["frames"] = round((at + s["beats"] * beat) * film.FPS) - round(at * film.FPS)
        at += s["beats"] * beat
    plates(name, hook, title, t["accent"], tmp)
    with ThreadPoolExecutor(2) as pool:
        clips = list(pool.map(lambda i: cut(shots[i], i, tmp), range(len(shots))))
    (tmp / "list.txt").write_text("".join(f"file '{c}'\n" for c in clips))
    film.sound(t, shots, at, tmp / "mix.wav")
    out = film.YOUTUBE / f"{name}-short.mp4"
    film.ff("-f", "concat", "-safe", "0", "-i", tmp / "list.txt", "-loop", "1", "-framerate", film.FPS, "-t", at, "-i", tmp / "frame.png", "-loop", "1", "-framerate", film.FPS, "-t", at, "-i", tmp / "outro.png", "-i", tmp / "mix.wav",
            "-filter_complex", f"[2]format=rgba,fade=in:st={at - OUTRO:.2f}:d=0.3:alpha=1[o];[0][1]overlay[a];[a][o]overlay,format=yuv420p[v]", "-map", "[v]", "-map", "3:a",
            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-maxrate", "14M", "-bufsize", "28M", "-profile:v", "high", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", out)
    print(f"{name}: {at:.1f} s -> {out}", flush=True)


if __name__ == "__main__":
    for g in sys.argv[1:] or shorts:
        make(g)
