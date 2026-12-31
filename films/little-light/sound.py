"""sound.py: wind, steps, bird and music for Little Light, all made in code.
    python sound.py      reads tmp/events.json (written by render.mjs), writes tmp/mix.wav"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "skills/2d-animation/scripts"))
import sfx

SR, LEN = sfx.SR, 60
N, rng = LEN * SR, np.random.default_rng(7)
dry, wet = np.zeros((2, N)), np.zeros((2, N))          # wet goes to the reverb
NOTE = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}


def hz(name): return 440 * 2 ** ((NOTE[name[:-1]] - 9 + 12 * (int(name[-1]) - 4)) / 12)


def add(t, x, gain=1.0, pan=0.0, send=.3):
    i = int(t * SR)
    x = np.asarray(x)[:max(0, N - i)] * gain
    for ch, g in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))):
        dry[ch, i:i + len(x)] += x * g * (1 - send * .4)
        wet[ch, i:i + len(x)] += x * g * send


def piano(f, d=3.2, v=1.0):
    """A soft felt piano: high partials die first, a little hammer noise."""
    t = sfx.time(d)
    x = sum(np.sin(2 * np.pi * f * k * np.sqrt(1 + .0004 * k * k) * t + k) * np.exp(-t * (1.1 + .75 * k + f / 900)) / k ** (2.1 - .5 * v) for k in range(1, 8))
    return v * .5 * x * np.clip(t / .006, 0, 1) * np.clip((d - t) / .2, 0, 1)


def bell(f, d=2.2, v=1.0):
    t = sfx.time(d)
    return v * .4 * (np.sin(2 * np.pi * f * t) * np.exp(-2.2 * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-6 * t) + .16 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-12 * t)) * np.clip(t / .003, 0, 1)


def pad(names, d, v=1.0, rise=1.4, fall=1.8, bright=4):
    t, x = sfx.time(d), 0
    for n in names:
        for cents in (-6, 5):
            f = hz(n) * 2 ** (cents / 1200)
            x = x + sum(np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6)) / k ** 1.9 for k in range(1, bright + 1))
    return v * .06 * x * np.clip(t / rise, 0, 1) ** 1.5 * np.clip((d - t) / fall, 0, 1) ** 1.5


def tune(at, beat, notes, v=.6, voice=piano, pan=.1, send=.5):
    for b, n in notes:
        add(at + b * beat, voice(hz(n), v=v), .34, pan + .1 * np.sin(b), send)


def chirp(v):
    parts = []
    for f0, f1, d in ((3300, 4700, .05), (4700, 3500, .07), (3900, 5000, .045)):
        t = sfx.time(d)
        parts += [np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * t / d) / SR) * np.sin(np.pi * t / d) ** .7, np.zeros(int(.012 * SR))]
    return .32 * v * np.concatenate(parts)


# ---------- effects from the picture ----------
LAMP = ["C5", "E5", "G5"]
off = 2
for e in json.loads((HERE / "tmp/events.json").read_text()):
    t, kind, v = e["t"], e["type"], e["v"]
    env = lambda d, a, k: sfx.env(sfx.time(d), a, k)
    if kind == "step":
        crunch = sfx.noise(.26, 600, 4200) * env(.26, .012, .05) * (1 + .6 * np.sign(np.sin(2 * np.pi * 61 * sfx.time(.26)))) * .5
        add(t, crunch, .30 * v, rng.uniform(-.1, .1), .12); add(t, sfx.thud(.5, .3), .30 * v, 0, .1)
        add(t - .1 if t > .1 else t, sfx.sweep(.07, 520, 410) * env(.07, .01, .02), .022 * v, 0, .2)                # a small squeak in the old knee
    elif kind == "chirp": add(t, chirp(v), .62, .25, .45)
    elif kind == "lampoff":
        for i, dt in enumerate((0, .17, .33)): add(t + dt, sfx.noise(.03, 1800, 7000) * env(.03, .001, .006), .16, 0, .2)
        add(t + .42, bell(hz(LAMP[off]) / 2, 2.4), .5, 0, .6); add(t + .42, sfx.sweep(.5, 300, 120) * env(.5, .01, .13), .16, 0, .3); off -= 1
    elif kind == "lampon": add(t, bell(hz(LAMP[int(v)]), 2.6), .62, .05, .6); add(t, sfx.pop(.4), .3, 0, .2)
    elif kind == "servo": add(t, sfx.sweep(.9, 150, 235, .7) * np.sin(np.pi * sfx.time(.9) / .9) ** .8 * (1 + .4 * np.sin(2 * np.pi * 27 * sfx.time(.9))), .055, 0, .25)
    elif kind == "nod": add(t, sfx.sweep(.4, 200, 260) * np.sin(np.pi * sfx.time(.4) / .4), .05, 0, .25)
    elif kind == "soft": add(t, sfx.noise(.3, 200, 1500) * env(.3, .05, .07), .14, .1, .2)
    elif kind in ("latch", "close"): add(t, sfx.bonk(.5), .42, 0, .25); add(t + .015, bell(1150, .3, .4), .16, 0, .3)
    elif kind == "warm": add(t, pad(["C4", "G4", "E5"], 2.6, .9, .5, 1.6), .5, 0, .6)
    elif kind == "sit": add(t, sfx.thud(1, .6), .6, 0, .2); add(t + .02, sfx.noise(.5, 300, 2600) * env(.5, .02, .12), .26, 0, .2)
    elif kind == "powerdown": add(t, sfx.sweep(2.0, 330, 52, .6) * np.clip(sfx.time(2.0) / .2, 0, 1) * np.clip((2.0 - sfx.time(2.0)) / .9, 0, 1), .13, 0, .5)
    elif kind == "powerup": add(t, sfx.sweep(1.0, 90, 392, .8) * np.sin(np.pi * sfx.time(1.0) / 1.0), .11, 0, .5)
    elif kind == "droop": add(t, sfx.thud(.5, .35), .28, 0, .3)
    elif kind == "flap":
        for i in range(5): add(t + i * .085, sfx.noise(.08, 250, 1900) * np.sin(np.pi * sfx.time(.08) / .08), .2 * (1 - .1 * i), .2, .2)
    elif kind == "fall": add(t + .38, sfx.noise(.45, 200, 2400) * env(.45, .03, .11), .24, -.1, .2); add(t + .4, sfx.thud(.5, .3), .28, -.1, .15)
    elif kind == "glint":
        for i, n in enumerate("C6 E6 G6 B6 D7 G7".split()): add(t + i * .06, bell(hz(n), 1.4, .5), .16, -.4 + .16 * i, .7)

# ---------- wind: soft, storm, silence, morning ----------
T = np.arange(N) / SR
level = np.interp(T, [0, 1.5, 12, 20, 28.2, 28.9, 33, 35, 38, 40, 41.5, 45, 60], [0, .5, .45, .42, .5, 1.75, 1.7, 1.05, .62, .5, .32, .18, .16])
gust = lambda p: 1 + .28 * np.sin(T * .9 + p) + .2 * np.sin(T * 2.3 + 2 * p)
for ch in (0, 1):
    low, high = sfx.noise(LEN, 120, 520), sfx.noise(LEN, 700, 1500)
    dry[ch] += level * gust(ch * .8) * low * .15 + np.clip(level - .55, 0, 9) * gust(ch + 2) ** 2 * high * .07

# ---------- music: one small theme. It asks at night, breaks off, and is answered in the morning ----------
THEME = [(0, "E4"), (1, "A4"), (1.5, "B4"), (2, "C5"), (3.5, "B4"), (4, "G4"), (5, "A4")]
add(.6, pad(["A2", "E3", "B3", "C4"], 6.8, 1.0), .75, -.1, .5); tune(1.5, .74, THEME, .55)                          # 1 alone
add(6.6, pad(["F2", "C3", "A3", "E4"], 5.6, .9), .7, .1, .5); tune(6.9, .74, [(0, "F3"), (1, "C4"), (2, "E4")], .45)       # 2
tune(12.1, .8, [(0, "B5"), (1.6, "E5"), (3, "B5")], .32); add(12, pad(["E4", "B4"], 4.2, .6), .5, .2, .7)              # 3 the bird
add(15.6, pad(["D3", "A3", "E4", "F4"], 5.0, .9), .7, 0, .5); tune(16.0, .8, [(0, "A4"), (1, "F4"), (2.2, "E4"), (4.4, "B4")], .45)  # 4 the choice
for at, chord, bass in ((20.1, ["C4", "E4", "A4"], "F2"), (22.7, ["C4", "E4", "G4"], "C3"), (25.2, ["B3", "D4", "G4"], "G2"), (27.0, ["C4", "E4", "A4"], "A2")):  # 5 care
    add(at, pad([bass, *chord], 3.4, .9, .9, 1.4), .72, 0, .5); add(at, piano(hz(bass), 3, .6), .3, -.2, .4)
tune(20.5, .72, [(0, "A4"), (1, "C5"), (1.5, "D5"), (2, "E5"), (3.5, "D5"), (4, "C5"), (5, "G4"), (6.4, "G4"), (7, "B4"), (7.5, "D5"), (8, "G5"), (9.2, "E5"), (10, "C5")], .6)
add(28.4, pad(["A1", "E2", "A2", "C3"], 7.2, 1.5, .6, 2), .95, 0, .4); add(31, pad(["F2", "B2", "E3"], 4.6, 1.1), .7, .1, .4)      # 6 storm
for b, n in ((29.0, "A2"), (30.4, "E2"), (31.8, "F2"), (33.6, "E2")): add(b, piano(hz(n), 3, .8), .42, -.1, .5)
for at, n, v in ((34.8, "E4", .5), (35.7, "A4", .46), (36.2, "B4", .42), (37.0, "C5", .36), (38.6, "B4", .22)): add(at, piano(hz(n), 3.5, v), .36, .1, .7)  # 7 the theme breaks off
add(41.2, pad(["C3", "G3", "D4", "E4"], 6.5, 1.1, 3.2, 2.4), .85, 0, .6); add(42.4, pad(["G4", "B4", "D5"], 5.0, .7, 2.4, 2), .6, .2, .7)        # 8 morning
tune(42.6, .42, [(0, "C4"), (1, "G4"), (2, "D5"), (3, "E5")], .42)
add(46.5, pad(["F2", "C3", "A3", "E4"], 4.6, .8), .6, 0, .5)                                                     # 9
for at, n in ((44.8, "G4"), (45.5, "A4"), (46.0, "C5"), (47.8, "E5")): add(at, piano(hz(n), 2.6, .45), .32, .1, .5)
for at, n in ((48.9, "C5"), (49.55, "E5"), (50.2, "G5")): add(at, piano(hz(n), 2.4, .55), .34, .1, .5)
add(50.6, pad(["G2", "D3", "B3", "D4"], 3.4, .9, 1.4, 1.2), .7, 0, .5)
for at, chord, bass in ((53.2, ["G3", "C4", "E4", "G4"], "C3"), (54.9, ["A3", "C4", "F4"], "F2"), (56.4, ["B3", "D4", "G4"], "G2"), (57.7, ["G3", "C4", "E4", "G4"], "C2")):  # 10, 11 together
    add(at, pad([bass, *chord], 3.0, 1.1, .5, 1.1, 5), .8, 0, .5); add(at, piano(hz(bass), 3, .7), .36, -.2, .4)
tune(53.9, .56, [(0, "E5"), (1, "G5"), (1.5, "A5"), (2, "C6"), (3.5, "B5"), (4, "G5"), (5, "A5"), (5.6, "B5"), (6.8, "C6")], .62)
tune(53.9, .56, [(0, "C5"), (1, "E5"), (2, "E5"), (4, "D5"), (6.8, "E5"), (6.8, "G4")], .4, pan=-.15)

# ---------- room, level, file ----------
t = sfx.time(2.6)
for ch in (0, 1):
    ir = sfx.band(rng.standard_normal(len(t)), 180, 4200) * np.exp(-2.5 * t) * np.clip(t / .012, 0, 1)
    ir /= np.sqrt((ir ** 2).sum())
    n = N + len(ir)
    dry[ch] += np.fft.irfft(np.fft.rfft(wet[ch], n) * np.fft.rfft(ir, n), n)[:N] * .8
dry *= np.clip(T / .4, 0, 1) * np.clip((LEN - T) / .7, 0, 1)
dry *= .5 / np.abs(dry).max()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-af", "acompressor=threshold=-20dB:ratio=2.2:attack=15:release=250,loudnorm=I=-17:TP=-2:LRA=14", "-ar", str(SR), str(HERE / "tmp/mix.wav")],
               input=dry.T.astype(np.float32).tobytes(), check=True)
print("tmp/mix.wav")
