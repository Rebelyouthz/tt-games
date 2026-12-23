"""Cuts one trailer per game: shots on the beat, moving captions, our own score and effects.

    CAP=<folder with the captures> GAMES=<folder with the game repos> \
      python scripts/reel/trailers.py [game ...] [--draft]

Writes public/media/film/<game>-trailer.{av1.mp4,mp4,webp} and src/data/trailers.json, which
tells the site how long each film is and where every chapter starts. The cut lists live in
trailers_cut.py. With YOUTUBE=<folder> each film is also written there for upload, with the mark
pouring in first (sting.cjs) and a cover picture. Needs ffmpeg, numpy, scipy, and Playwright for the lettering (type.cjs).
"""
import json
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from scipy.io import wavfile

sys.path.insert(0, str(Path(__file__).parent))
import score as sc  # noqa: E402
from trailers_cut import SITE, trailers  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
CAP = Path(os.environ["CAP"])
GAMES = Path(os.environ.get("GAMES", "."))
FILM = ROOT / "public/media/film"
FPS = 30
DRAFT = "--draft" in sys.argv
YOUTUBE = Path(os.environ["YOUTUBE"]) if os.environ.get("YOUTUBE") else None
# How long the mark holds the screen before it starts to run off the first shot (sting.cjs).
STING = 1.55


def run(*a):
    subprocess.run([str(x) for x in a], check=True)


def ff(*a):
    run("ffmpeg", "-hide_banner", "-v", "error", "-y", *a)


def source(name):
    """A shot's file: under the captures, else in the site's media, else in a game's repo."""
    for base in (CAP, ROOT / "public/media", GAMES):
        if (base / name).exists():
            return base / name
    raise SystemExit(f"no such shot: {name}")


def audio(path, start=0.0, dur=None, tempo=1.0):
    """Any file's sound as stereo float, silence when it has none."""
    cmd = ["ffmpeg", "-v", "error", "-ss", str(start), *(["-t", str(dur * tempo)] if dur else []), "-i", str(path), *(["-af", f"atempo={tempo:.5f}"] if tempo != 1 else []), "-f", "f32le", "-ac", "2", "-ar", str(sc.SR), "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float) if raw else np.zeros((0, 2))


def length(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout)


def cut(shot, i, tmp, card):
    """One shot, exactly `frames` long, with a push on the cut and its caption moving in."""
    n = shot["frames"]
    dur = n / FPS
    speed = shot.get("speed", 1)
    src = source(shot["src"])
    fast = shot["mood"] in ("fight", "final")
    out = tmp / f"s{i:02d}.mp4"
    chain = []
    if speed != 1:
        chain.append(f"setpts=(PTS-STARTPTS)/{speed}")
    if shot.get("phone"):
        # A tall phone screen, without its status and address bars, in front of a dark, blurred
        # copy of itself.
        chain.append(
            "crop=iw:ih*0.812:0:ih*0.071,split[pa][pb];[pa]scale=1920:-2,crop=1920:1080,gblur=sigma=46,eq=brightness=-0.16:saturation=1.1[pg];"
            "[pb]scale=-2:1000:flags=lanczos[pf];[pg][pf]overlay=(W-w)/2:(H-h)/2"
        )
    else:
        if shot.get("crop"):
            # Crops are given on a 1920x1080 picture, whatever size the capture has.
            chain.append(f"scale=1920:1080:flags=lanczos,crop={shot['crop']}")
        chain.append("scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080")
    chain.append(f"fps={FPS}")
    if fast:
        chain.append("scale=w='2*round(960*(1+0.07*exp(-9*t)))':h=-2:eval=frame,crop=1920:1080")
    elif not shot.get("still") or shot.get("phone"):
        chain.append("scale=w='2*round(960*(1+0.022*t/%.2f))':h=-2:eval=frame,crop=1920:1080" % dur)
    chain.append("setsar=1,format=yuv420p")
    vf = ",".join(chain)
    args = ["-ss", shot.get("start", 0), "-t", dur * speed + 0.4, "-i", src]
    if shot.get("still"):
        args = ["-loop", "1", "-framerate", FPS, "-t", dur + 0.2, "-i", src]
        if not shot.get("phone"):
            vf = f"scale=3840:2160:force_original_aspect_ratio=increase,crop=3840:2160,scale=w='2*round(960*(1.02+0.07*t/{dur:.2f}))':h=-2:eval=frame,crop=1920:1080,fps={FPS},setsar=1,format=yuv420p"
    if card:
        args += ["-loop", "1", "-framerate", FPS, "-t", dur, "-i", card["shade"], "-loop", "1", "-framerate", FPS, "-t", dur, "-i", card["title"], "-loop", "1", "-framerate", FPS, "-t", dur, "-i", card["sub"]]
        o = max(0.4, dur - 0.32)
        fc = (
            f"[0:v]{vf}[v0];[1]format=rgba,fade=in:d=0.25:alpha=1,fade=out:st={o}:d=0.3:alpha=1[k];"
            f"[2]format=rgba,fade=in:st=0.06:d=0.22:alpha=1,fade=out:st={o}:d=0.25:alpha=1[t];"
            f"[3]format=rgba,fade=in:st=0.28:d=0.3:alpha=1,fade=out:st={o}:d=0.25:alpha=1[u];"
            f"[v0][k]overlay[a];[a][t]overlay=x='-90*exp(-9*t)+10*t':y=0[b];[b][u]overlay=x='-60*exp(-7*max(0,t-0.2))+10*t':y=0,format=yuv420p[v]"
        )
        ff(*args, "-filter_complex", fc, "-map", "[v]", "-frames:v", n, "-r", FPS, "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", out)
    else:
        ff(*args, "-filter_complex", f"[0:v]{vf}[v]", "-map", "[v]", "-frames:v", n, "-r", FPS, "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", out)
    got = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", out], capture_output=True, text=True).stdout.strip().strip(","))
    if got < n:
        raise SystemExit(f"{shot['src']} ends too early: {got} of {n} frames from {shot.get('start', 0)} s")
    return out


def end_card(t, tmp, cards, frames, last):
    """The title over the last picture, sunk into the dark; the mark and the line follow on the beat."""
    out = tmp / "end.mp4"
    dur = frames / FPS
    still = tmp / "last.png"
    ff("-sseof", "-0.2", "-i", last, "-frames:v", "1", still)
    beat = 60 / t["bpm"]
    args = ["-loop", "1", "-framerate", FPS, "-t", dur, "-i", still]
    for k in ("end-title", "end-logo", "end-line", "end-site"):
        args += ["-loop", "1", "-framerate", FPS, "-t", dur, "-i", cards[k]]
    fc = (
        f"[0]scale=1920:1080,gblur=sigma=30,eq=brightness=-0.27:saturation=0.75,scale=w='2*round(960*(1.1-0.05*t/{dur:.2f}))':h=-2:eval=frame,crop=1920:1080,setsar=1[bg];"
        f"[1]format=rgba,fade=in:d=0.1:alpha=1,scale=w='2*round(960*(1+0.10*exp(-7*t)+0.012*t))':h=-2:eval=frame[a];"
        f"[2]format=rgba,fade=in:st={beat * 2:.2f}:d=0.35:alpha=1[b];[3]format=rgba,fade=in:st={beat * 3:.2f}:d=0.4:alpha=1[c];[4]format=rgba,fade=in:st={beat * 4:.2f}:d=0.3:alpha=1[d];"
        f"[bg][a]overlay=(W-w)/2:(H-h)/2[x];[x][b]overlay[y];[y][c]overlay[z];[z][d]overlay=x='-50*exp(-8*max(0,t-{beat * 4:.2f}))':y=0,fade=out:st={dur - 0.8:.2f}:d=0.8,format=yuv420p[v]"
    )
    ff(*args, "-filter_complex", fc, "-map", "[v]", "-frames:v", frames, "-r", FPS, "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", out)
    return out


def sound(t, shots, total, path):
    desk = sc.Desk(total + 0.2)
    beat = 60 / t["bpm"]
    sections = []
    for s in shots:
        if sections and sections[-1][2] == s["mood"]:
            sections[-1][1] += s["beats"]
        else:
            sections.append([s["at"] / beat, s["beats"], s["mood"]])
    score = np.zeros((desk.n, 2))
    if t.get("tracks"):
        # The game's own music, one piece per mood, joined with short crossfades.
        for b0, beats, mood in sections:
            tr = t["tracks"].get(mood)
            if not tr:
                continue
            d = beats * beat
            x = audio(source(tr[0]), tr[1], d + 0.5, tr[3])
            f = int(0.35 * sc.SR)
            x[:f] *= np.linspace(0, 1, f)[:, None] ** 0.5
            x[-f:] *= np.linspace(1, 0, f)[:, None] ** 0.5
            i = int(b0 * beat * sc.SR)
            x = x[: desk.n - i]
            score[i : i + len(x)] += x * tr[2]
            if mood in ("fight", "final", "end"):
                desk.put(b0 * beat, sc.impact(1.1), 0.7, 0.4)
                desk.put(max(0, b0 * beat - 1.6), sc.riser(min(1.6, max(0.4, b0 * beat))), 0.45, 0.3)
    else:
        score = sc.compose(desk, sections, t["bpm"], t["root"], t["style"])
    fx_bank = {k: [audio(source(f)) for f in v] for k, v in t.get("samples", {}).items()}
    for s in shots:
        if s["mood"] in ("calm", "open"):
            desk.put(max(0, s["at"] - 0.18), sc.whoosh(0.45, pan=sc.rng.uniform(-0.5, 0.5)), 0.32, 0.3)
        elif s["at"] > 0:
            desk.put(max(0, s["at"] - 0.12), sc.whoosh(0.28), 0.4, 0.2)
            desk.put(s["at"], sc.thump(), 0.55, 0.3)
        speed = s.get("speed", 1)
        start = s.get("start", 0)
        dur = s["frames"] / FPS
        if s.get("own"):
            # What the game itself sounded like while it was filmed.
            x = audio(source(s["src"]), start, dur * speed) * s["own"]
            if speed == 1:
                f = min(len(x) // 2, int(0.06 * sc.SR))
                x[:f] *= np.linspace(0, 1, f)[:, None]
                x[len(x) - f :] *= np.linspace(1, 0, f)[:, None]
                desk.put(s["at"], x)
        ev = (CAP / s["src"]).with_suffix(".json")
        if ev.exists():
            last = -1.0
            for e in json.loads(ev.read_text()):
                at = (e["t"] - start) / speed
                if not 0 <= at < dur - 0.05 or at - last < (0.11 if e["e"] in ("kill", "hit") else 0.02):
                    continue
                last = at
                kind = t.get("map", {}).get(e["e"], e["e"])
                pan = sc.rng.uniform(-0.45, 0.45)
                if kind in fx_bank:
                    x = fx_bank[kind][sc.rng.integers(len(fx_bank[kind]))]
                    desk.put(s["at"] + at, x, sc.rng.uniform(0.35, 0.6), 0.12)
                else:
                    for make in sc.FX.get(kind, []):
                        desk.put(s["at"] + at, make(), sc.rng.uniform(0.3, 0.48), 0.15, pan)
        for at, f, gain in s.get("voice", []):
            x = audio(source(f))
            # Leave room for the words.
            i, n = int((s["at"] + at) * sc.SR), len(x)
            dip = np.ones(desk.n)
            dip[max(0, i - 4800) : i + n + 4800] = 0.42
            dip = np.convolve(dip, np.ones(2400) / 2400, "same")
            score *= dip[:, None]
            desk.put(s["at"] + at, x, gain, 0.22)
    mix = desk.dry * 0.8 + desk.reverb(2.2) * 0.5 + score
    fade = int(1.2 * sc.SR)
    mix = mix[: int(total * sc.SR)]
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    mix = np.tanh(mix / (np.percentile(np.abs(mix), 99.9) + 1e-9) * 0.9)
    raw = path.with_suffix(".raw.wav")
    wavfile.write(raw, sc.SR, (mix * 32000).astype(np.int16))
    # One gain for the whole film, so the quiet parts stay quiet, and a limiter for the peaks.
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(raw), "-af", "highpass=f=28,ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    loud = float(log.rsplit("I:", 1)[1].split("LUFS")[0])
    ff("-i", raw, "-af", f"highpass=f=28,volume={-14.5 - loud:.2f}dB,alimiter=limit=0.87:attack=4:release=60:level=0", "-ar", sc.SR, path)


def for_youtube(name, t, master, mix, tmp):
    """The same film with the TT Games mark in front of it. The end card already carries it."""
    YOUTUBE.mkdir(parents=True, exist_ok=True)
    plates = CAP / "sting"
    if not plates.exists():
        run("node", ROOT / "scripts/reel/sting.cjs", plates)
    desk = sc.Desk(STING + 4)
    desk.put(0.0, sc.whoosh(0.7), 0.5, 0.3)
    desk.put(0.05, sc.riser(0.62), 0.35, 0.3)
    desk.put(0.66, sc.impact(1.2), 0.85, 0.5)
    desk.put(0.7, sc.chime(t.get("root", 57) + 12), 0.3, 0.6)
    desk.put(STING - 0.05, sc.whoosh(0.9), 0.6, 0.3)
    for d in (0.98, 1.2, 1.38):
        desk.put(d, sc.squelch(), 0.18, 0.4)
    x = desk.dry * 0.8 + desk.reverb(1.8) * 0.5
    x *= 0.62 / (np.abs(x).max() + 1e-9)
    wavfile.write(tmp / "sting.wav", sc.SR, (x * 32000).astype(np.int16))
    out = YOUTUBE / f"{name}.mp4"
    ff(
        "-f", "lavfi", "-t", STING, "-i", f"color=black:s=1920x1080:r={FPS}", "-i", master, "-framerate", FPS, "-i", plates / "s%03d.png", "-i", tmp / "sting.wav", "-i", mix,
        "-filter_complex",
        f"[0]format=yuv420p,setsar=1[k];[1]setsar=1[m];[k][m]concat=n=2:v=1:a=0[f];[f][2]overlay=eof_action=pass,format=yuv420p[v];"
        f"[4]adelay={int(STING * 1000)}:all=1[a4];[3][a4]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.87:level=0[a]",
        "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-maxrate", "16M", "-bufsize", "32M", "-profile:v", "high", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", out,
    )


def make(name, places):
    t = trailers[name]
    beat = 60 / t["bpm"]
    tmp = Path(tempfile.mkdtemp(prefix=f"trailer-{name}-"))
    shots = [dict(s) for s in t["shots"]]
    at = 0.0
    for s in shots:
        s["at"] = at
        # Frames are counted from the beat grid, so rounding never adds up.
        s["frames"] = round((at + s["beats"] * beat) * FPS) - round(at * FPS)
        at += s["beats"] * beat
    ends = {"src": "end", "beats": t.get("end", 10), "mood": "end", "at": at}
    ends["frames"] = round((at + ends["beats"] * beat) * FPS) - round(at * FPS)
    total = at + ends["beats"] * beat

    spec = {"accent": t["accent"], "title": t["title"], "line": t["line"], "site": SITE, "shots": [{"caption": s.get("caption"), "sub": s.get("sub"), "small": s.get("small", False)} for s in shots]}
    (tmp / "spec.json").write_text(json.dumps(spec))
    run("node", ROOT / "scripts/reel/type.cjs", tmp / "spec.json", tmp)
    cards = {k: tmp / f"{k}.png" for k in ("end-title", "end-logo", "end-line", "end-site")}

    def one(i):
        c = {k: tmp / f"{i}-{k}.png" for k in ("shade", "title", "sub")} if shots[i].get("caption") else None
        return cut(shots[i], i, tmp, c)

    with ThreadPoolExecutor(3) as pool:
        clips = list(pool.map(one, range(len(shots))))
    clips.append(end_card(t, tmp, cards, ends["frames"], clips[-1]))
    (tmp / "list.txt").write_text("".join(f"file '{c}'\n" for c in clips))
    sound(t, shots + [ends], total, tmp / "mix.wav")

    FILM.mkdir(parents=True, exist_ok=True)
    base = FILM / f"{name}-trailer"
    if DRAFT:
        ff("-f", "concat", "-safe", "0", "-i", tmp / "list.txt", "-i", tmp / "mix.wav", "-vf", "scale=1280:-2", "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-c:a", "aac", "-b:a", "160k", "-shortest", CAP / f"{name}-draft.mp4")
    else:
        master = tmp / "master.mp4"
        ff("-f", "concat", "-safe", "0", "-i", tmp / "list.txt", "-c", "copy", master)
        tail = ["-c:a", "aac", "-b:a", "176k", "-shortest", "-movflags", "+faststart"]
        ff("-i", master, "-i", tmp / "mix.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-maxrate", "4200k", "-bufsize", "8400k", "-profile:v", "high", "-pix_fmt", "yuv420p", *tail, f"{base}.mp4")
        ff("-i", master, "-i", tmp / "mix.wav", "-c:v", "libsvtav1", "-preset", "7", "-crf", "35", "-svtav1-params", "mbr=2600", "-g", "240", "-pix_fmt", "yuv420p10le", *tail, f"{base}.av1.mp4")
        p = t["poster"]
        ff("-ss", p[1], "-i", source(p[0]), "-frames:v", "1", "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080", "-c:v", "libwebp", "-quality", "80", f"{base}.webp")
        if YOUTUBE:
            for_youtube(name, t, master, tmp / "mix.wav", tmp)
    places[name] = {"length": round(total, 2), "chapters": {s["chapter"]: round(s["at"], 2) for s in shots if s.get("chapter")}}
    print(f"{name}: {total:.1f} s, {len(shots)} shots, {tmp}", flush=True)


if __name__ == "__main__":
    want = [a for a in sys.argv[1:] if not a.startswith("--")] or list(trailers)
    data = ROOT / "src/data/trailers.json"
    places = json.loads(data.read_text()) if data.exists() else {}
    for g in want:
        make(g, places)
        data.write_text(json.dumps(places, indent=2) + "\n")
