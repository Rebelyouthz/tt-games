"""Trailer music and sound effects, rendered from code with numpy and scipy.

compose() writes a score that follows the cut: every section has a mood, and drums, bass and
chords come in and drop out with it, with a riser into and an impact on every fight.
"""
import numpy as np
from scipy import signal

SR = 48000
PI2 = 2 * np.pi
rng = np.random.default_rng(1987)


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def filt(x, cut, mode="lowpass", order=2):
    return signal.sosfilt(signal.butter(order, cut, mode, fs=SR, output="sos"), x)


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def env(t, attack, decay):
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def saw(freq, t, voices=5, spread=0.007, harmonics=14):
    """Detuned band-limited saws, left and right."""
    out = np.zeros((len(t), 2))
    top = max(1, min(harmonics, int(16000 / freq)))
    for v in range(voices):
        d = (v / max(1, voices - 1) - 0.5) * 2
        ph = PI2 * freq * (1 + d * spread) * t + rng.uniform(0, PI2)
        w = sum(np.sin(ph * h) / h for h in range(1, top + 1))
        out[:, 0] += w * (0.5 - 0.42 * d)
        out[:, 1] += w * (0.5 + 0.42 * d)
    return out / voices


def stereo(x, pan=0.0):
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2


# ── one-shots ────────────────────────────────────────────────────────────────


def kick(hard=1.0):
    t = t_(0.5)
    body = np.sin(PI2 * (44 * t + 5.4 * (1 - np.exp(-38 * t)))) * np.exp(-7 * t)
    return np.tanh((body + 0.3 * rng.standard_normal(len(t)) * np.exp(-220 * t)) * 1.7 * hard)


def snare():
    t = t_(0.42)
    n = rng.standard_normal(len(t))
    return np.tanh(filt(n, 1500, "highpass") * np.exp(-15 * t) * 0.8 + np.sin(PI2 * (186 * t + 0.7 * (1 - np.exp(-60 * t)))) * np.exp(-19 * t) * 0.9 + filt(n, [400, 1800], "bandpass") * np.exp(-9 * t) * 0.3)


def hat(open_=False):
    t = t_(0.3 if open_ else 0.08)
    return filt(rng.standard_normal(len(t)), 8200, "highpass", 4) * np.exp(-t * (14 if open_ else 60)) * 0.5


def tom(note):
    t = t_(0.8)
    f = hz(note)
    return np.tanh((np.sin(PI2 * (f * t + 1.6 * (1 - np.exp(-22 * t)))) * np.exp(-5 * t) + 0.25 * filt(rng.standard_normal(len(t)), 1400) * np.exp(-40 * t)) * 1.5)


def impact(size=1.0):
    t = t_(3.2)
    sub = np.sin(PI2 * (31 * t + 3.4 * (1 - np.exp(-9 * t)))) * np.exp(-1.7 * t)
    crack = filt(rng.standard_normal(len(t)), 5200) * np.exp(-17 * t)
    air = filt(rng.standard_normal(len(t)), [180, 1500], "bandpass") * np.exp(-2.6 * t) * 0.5
    return stereo(np.tanh((sub * 1.5 + crack * 0.8 + air) * 1.5 * size))


def riser(dur):
    t = t_(dur)
    p = t / dur
    n = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    # A noise sweep in slices, so the band can climb.
    size = SR // 20
    for i in range(0, len(t), size):
        q = i / len(t)
        lo = 260 * 14**q
        out[i : i + size] = filt(n[max(0, i - 400) : i + size], [lo, min(lo * 2.4, 19000)], "bandpass")[-len(out[i : i + size]) :]
    tone = np.sin(PI2 * (70 * t + 180 * dur * p**3 / 3)) * 0.3
    return stereo((out + tone) * p**2.2 * 0.8)


def whoosh(dur=0.5, pan=0.0):
    t = t_(dur)
    p = t / dur
    n = filt(rng.standard_normal(len(t)), [350, 4200], "bandpass")
    return stereo(n * np.sin(np.pi * p) ** 2.4 * 0.7, pan)


def reverse_swell(note, dur):
    t = t_(dur)
    return (saw(hz(note), t, 7, 0.01) + saw(hz(note + 7), t, 5, 0.01) * 0.6) * (t / dur)[:, None] ** 3 * 0.5


def braam(note, dur=2.6):
    t = t_(dur)
    x = saw(hz(note), t, 7, 0.012, 24) + saw(hz(note - 12), t, 5, 0.006, 24) + 0.5 * saw(hz(note + 7), t, 5, 0.01, 18)
    e = (np.minimum(1, t * 22) * np.exp(-t * 1.25))[:, None]
    return np.tanh(np.stack([filt(x[:, c], 1500) for c in (0, 1)], 1) * 1.8) * e


def slash():
    t = t_(0.26)
    n = rng.standard_normal(len(t))
    return filt(n, [1800, 9000], "bandpass") * np.minimum(1, t * 90) * np.exp(-19 * t) * 0.9 + np.sin(PI2 * (2300 * t - 1900 * t * t)) * np.exp(-30 * t) * 0.12


def thump():
    t = t_(0.3)
    n = rng.standard_normal(len(t))
    return np.tanh(np.sin(PI2 * (58 * t + 2.2 * (1 - np.exp(-40 * t)))) * np.exp(-13 * t) * 1.4 + filt(n, 2300) * np.exp(-42 * t) * 0.8)


def squelch():
    t = t_(0.24)
    f = 420 * np.exp(-9 * t) + 90
    return np.tanh((np.sin(PI2 * np.cumsum(f) / SR) + 0.35 * filt(rng.standard_normal(len(t)), [500, 2600], "bandpass")) * np.exp(-14 * t) * 1.5) * 0.8


def shot():
    t = t_(0.2)
    return np.tanh((filt(rng.standard_normal(len(t)), 6500) * np.exp(-30 * t) + np.sin(PI2 * (90 * t + 2.4 * (1 - np.exp(-60 * t)))) * np.exp(-24 * t)) * 1.6) * 0.75


def tick():
    t = t_(0.09)
    return (np.sin(PI2 * 1900 * t) + 0.5 * np.sin(PI2 * 2850 * t)) * np.exp(-70 * t) * 0.4


def chime(root=72):
    out = np.zeros(int(1.7 * SR))
    for i, n in enumerate([0, 7, 12, 16, 19]):
        t = t_(1.2)
        s = np.sin(PI2 * hz(root + n) * t + 0.7 * np.sin(PI2 * hz(root + n) * 2.01 * t) * np.exp(-7 * t)) * np.exp(-3.6 * t)
        at = int(i * 0.055 * SR)
        out[at : at + len(s)] += s[: len(out) - at]
    return out * 0.3


FX = {"kill": [thump, slash], "hit": [thump], "special": [lambda: impact(0.6)[:, 0]], "level": [chime], "buy": [chime], "move": [tick], "card": [tick], "squelch": [squelch, thump], "shot": [shot, thump]}


# ── the mixing desk ──────────────────────────────────────────────────────────


class Desk:
    def __init__(self, seconds):
        self.n = int(seconds * SR)
        self.dry = np.zeros((self.n, 2))
        self.wet = np.zeros((self.n, 2))
        self.duck = np.ones(self.n)

    def put(self, at, x, gain=1.0, send=0.0, pan=0.0):
        if x.ndim == 1:
            x = stereo(x, pan)
        i = int(at * SR)
        if i < 0:
            x, i = x[-i:], 0
        x = x[: max(0, self.n - i)]
        if not len(x):
            return
        self.dry[i : i + len(x)] += x * gain
        if send:
            self.wet[i : i + len(x)] += x * gain * send

    def pump(self, at, depth=0.5, rel=0.22):
        i = int(at * SR)
        t = t_(rel * 3)[: max(0, self.n - i)]
        self.duck[i : i + len(t)] = np.minimum(self.duck[i : i + len(t)], 1 - depth * np.exp(-t / rel))

    def reverb(self, seconds=2.8, tone=5200):
        t = t_(seconds)
        out = np.zeros((self.n, 2))
        for c in (0, 1):
            ir = filt(rng.standard_normal(len(t)), tone) * np.exp(-t * 6.9 / seconds) * np.minimum(1, t * 160)
            ir /= np.sqrt((ir**2).sum())
            out[:, c] = signal.fftconvolve(self.wet[:, c], ir)[: self.n]
        return out


STYLES = {
    # scale degrees of the chord roots per bar, chord quality, and the character of the parts
    "epic": dict(roots=[0, -4, 3, -2], third=[3, 4, 4, 4], arp=[0, 7, 12, 15, 12, 7], drive=0.55, toms=True),
    "neon": dict(roots=[0, 0, -4, -2], third=[3, 3, 4, 4], arp=[0, 12, 7, 12, 10, 12, 7, 3], drive=0.95, toms=False),
    "depth": dict(roots=[0, 1, 0, -2], third=[3, 4, 3, 4], arp=[0, 3, 7, 12, 15, 12, 7, 3], drive=0.85, toms=False),
    "night": dict(roots=[0, -2, -4, -5], third=[3, 4, 4, 3], arp=[0, 7, 15, 7, 12, 7, 3, 7], drive=0.7, toms=True),
    "water": dict(roots=[0, 3, -2, -4], third=[3, 4, 4, 4], arp=[12, 7, 3, 7, 15, 12, 7, 3], drive=0.75, toms=False),
}


def compose(desk, sections, bpm, root, style):
    """sections: list of (start beat, beats, mood) with mood open, calm, fight, final or end."""
    st = STYLES[style]
    beat = 60 / bpm
    music = Desk(desk.n / SR)
    drums = desk
    k, s, h, ho = kick(), snare(), hat(), hat(True)
    for i, (b0, beats, mood) in enumerate(sections):
        nxt = sections[i + 1][2] if i + 1 < len(sections) else None
        heavy = mood in ("fight", "final")
        at = b0 * beat
        if heavy:
            drums.put(at, impact(1.0), 0.75, 0.35)
            drums.put(at, braam(root - 12), 0.4 if mood == "fight" else 0.55, 0.3)
        if mood == "end":
            drums.put(at, impact(1.25), 0.95, 0.6)
            music.put(at, braam(root - 12, 4), 0.5, 0.6)
        if nxt in ("fight", "final", "end") and beats >= 3:
            d = min(4, beats) * beat
            drums.put(at + beats * beat - d, riser(d), 0.55, 0.3)
        for b in np.arange(0, beats, 1.0):
            abs_b = b0 + b
            bar = int(abs_b // 4)
            r = root + st["roots"][bar % 4]
            third = st["third"][bar % 4]
            now = (abs_b) * beat
            # chords
            if abs_b % 4 == 0 or b == 0:
                left = min(4 - abs_b % 4, beats - b) if mood != "end" else beats
                t = t_(left * beat + 0.5)
                e = (np.minimum(1, t * (2.2 if not heavy else 9)) * np.minimum(1, np.maximum(0, (len(t) / SR - t) / 0.5)))[:, None]
                notes = [0, 7, 12, 12 + third] if mood != "open" else [0, 7, 12]
                pad = sum(saw(hz(r + q), t, 5, 0.008, 10) for q in notes)
                cut = {"open": 700, "calm": 1300, "fight": 2400, "final": 3200, "end": 1500}[mood]
                pad = np.stack([filt(pad[:, c], cut) for c in (0, 1)], 1) * e
                music.put(now, pad, {"open": 0.16, "calm": 0.13, "fight": 0.11, "final": 0.14, "end": 0.16}[mood], 0.55)
            if mood == "end":
                continue
            # bass
            if heavy:
                for q in np.arange(0, 1, 0.25 if st["drive"] > 0.8 else 0.5):
                    t = t_(beat * 0.3)
                    f = hz(r - 24 + (12 if q == 0.75 and int(abs_b) % 4 == 3 else 0))
                    x = np.tanh((np.sin(PI2 * f * t) + 0.55 * np.sign(np.sin(PI2 * f * t)) * st["drive"]) * 1.4) * np.exp(-t * 6)
                    music.put(now + q * beat, filt(x, 900), 0.42)
            elif b % 2 == 0:
                t = t_(beat * 2)
                music.put(now, np.sin(PI2 * hz(r - 24) * t) * np.minimum(1, t * 12) * np.exp(-t * 1.1), 0.34)
            # arpeggio
            if mood != "open":
                steps = st["arp"]
                for q in range(4):
                    n = steps[int(abs_b * 4 + q) % len(steps)]
                    if n in (15,) and third == 4:
                        n = 16
                    t = t_(0.35)
                    f = hz(r + 12 + n)
                    x = (np.sin(PI2 * f * t + 0.9 * np.sin(PI2 * f * 2 * t) * np.exp(-14 * t))) * np.exp(-t * (11 if heavy else 7))
                    music.put(now + q * beat / 4, x, 0.12 if heavy else 0.17, 0.6, pan=0.6 * np.sin(abs_b + q))
            # drums
            if heavy:
                four = st["drive"] > 0.8
                if four or b % 4 in (0, 2) or (b % 4 == 3 and st["toms"]):
                    drums.put(now, k, 0.75)
                    music.pump(now, 0.55)
                if not four and b % 4 == 2:
                    drums.put(now + beat * 0.75, k, 0.5)
                if abs_b % 2 == 1:
                    drums.put(now, s, 0.5, 0.25)
                for q in range(4):
                    drums.put(now + q * beat / 4, h, 0.16 if q % 2 else 0.28, 0, pan=0.25)
                if mood == "final":
                    drums.put(now + beat / 2, ho, 0.24, 0.1, pan=-0.3)
                if st["toms"] and abs_b % 4 == 3:
                    for q, n in enumerate((45, 43, 40, 38)):
                        drums.put(now + q * beat / 4, tom(n), 0.42, 0.3, pan=0.5 - q * 0.3)
            elif mood == "calm":
                if b % 4 == 0:
                    drums.put(now, k, 0.42, 0.2)
                    music.pump(now, 0.3)
                if b % 4 == 2:
                    drums.put(now, s, 0.2, 0.5)
                drums.put(now + beat / 2, h, 0.16, 0.1, pan=-0.3)
            elif mood == "open" and b % 4 == 0:
                drums.put(now, tom(33), 0.6, 0.7)
    return (music.dry + music.reverb() * 0.9) * music.duck[:, None]
