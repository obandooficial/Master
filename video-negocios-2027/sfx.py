#!/usr/bin/env python3
"""Sintetiza los efectos de sonido y una base musical a partir de build/sfx_events.json.

Salida: build/sfx.wav (efectos) y build/music.wav (base rítmica), estéreo 44.1 kHz.
Todo se genera aquí mismo con numpy: no hace falta descargar audios.
"""
import json, os, wave
import numpy as np

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
rng = np.random.default_rng(3)

tl = json.load(open(os.path.join(BUILD, "timeline.json"), encoding="utf-8"))
events = json.load(open(os.path.join(BUILD, "sfx_events.json"), encoding="utf-8"))
N = int((tl["duration"] + 1) * SR)


def tt(d):
    return np.arange(int(d * SR)) / SR


def lowpass(x, cut):
    """Filtro de un polo con frecuencia de corte variable (array o escalar)."""
    cut = np.broadcast_to(np.asarray(cut, dtype=float), x.shape)
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x); prev = 0.0
    for i in range(len(x)):
        prev = (1 - a[i]) * x[i] + a[i] * prev
        y[i] = prev
    return y


def env(n, attack, release):
    e = np.ones(n)
    a = int(attack * SR); r = int(release * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r) ** 2
    return e


def whoosh(d=0.5, lo=300, hi=5000):
    n = int(d * SR); x = rng.standard_normal(n)
    sweep = np.concatenate([np.geomspace(lo, hi, n // 2), np.geomspace(hi, lo, n - n // 2)])
    y = lowpass(x, sweep) - lowpass(x, sweep / 6)
    shape = np.sin(np.linspace(0, np.pi, n)) ** 1.6
    return y * shape / (np.abs(y).max() + 1e-9)


def impact():
    t = tt(0.9)
    f = 38 + 90 * np.exp(-t * 14)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5)
    click = rng.standard_normal(len(t)) * np.exp(-t * 60) * 0.6
    y = body + lowpass(click, 2500)
    return np.tanh(y * 1.8) / np.tanh(1.8)


def pop():
    t = tt(0.12)
    f = 500 + 900 * (t / t[-1])
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 38)


def tick():
    t = tt(0.03)
    x = rng.standard_normal(len(t)) * np.exp(-t * 220)
    return (x - lowpass(x, 3000)) * 0.9


def click():
    t = tt(0.06)
    return (np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 120) + tick()[:len(t)].sum() * 0) * 0.9


def typing():
    t = tt(0.05)
    x = rng.standard_normal(len(t)) * np.exp(-t * 140)
    return lowpass(x, 4000) * 1.4 + np.sin(2 * np.pi * 220 * t) * np.exp(-t * 90) * 0.3


def ding():
    t = tt(1.0)
    return (np.sin(2 * np.pi * 1318.5 * t) + 0.6 * np.sin(2 * np.pi * 1975.5 * t) + 0.3 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 5) * 0.5


def sparkle():
    out = np.zeros(int(0.8 * SR))
    for i, f in enumerate([1760, 2217, 2637, 3520, 2960]):
        t = tt(0.4); s = int(i * 0.06 * SR)
        out[s:s + len(t)] += np.sin(2 * np.pi * f * t) * np.exp(-t * 12) * 0.35
    return out


def riser(d=1.6):
    t = tt(d)
    f = np.geomspace(180, 1400, len(t))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4
    noise = whoosh(d, 400, 8000) * 0.6
    return (tone + noise[:len(t)]) * (t / d) ** 2


def swoosh():
    return whoosh(0.28, 800, 7000) * 0.8


BANK = {"whoosh": lambda: whoosh(0.55), "impact": impact, "pop": pop, "tick": tick, "click": click,
        "type": typing, "ding": ding, "sparkle": sparkle, "riser": riser, "swoosh": swoosh}
GAIN = {"whoosh": 0.55, "impact": 0.95, "pop": 0.45, "tick": 0.35, "click": 0.6, "type": 0.35,
        "ding": 0.35, "sparkle": 0.4, "riser": 0.45, "swoosh": 0.4}
cache = {}

sfx = np.zeros((N, 2))
for i, e in enumerate(events):
    typ = e["type"]
    if typ not in cache or typ in ("whoosh", "swoosh", "tick", "type"):
        cache[typ] = BANK[typ]()  # variaciones aleatorias para que no suene repetido
    s = cache[typ] * GAIN[typ] * e.get("gain", 1)
    start = int(e["t"] * SR)
    if start >= N: continue
    s = s[:N - start]
    pan = np.sin(i * 1.7) * 0.35  # cada efecto un poco a izquierda o derecha
    sfx[start:start + len(s), 0] += s * (1 - pan)
    sfx[start:start + len(s), 1] += s * (1 + pan)

# ----- base musical: 118 bpm, bombo + hi-hat + acordes suaves -----
BPM = 118; beat = 60 / BPM
music = np.zeros((N, 2))
kt = tt(0.35); kick = np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-kt * 30)) / SR) * np.exp(-kt * 9)
ht = tt(0.06)
chords = [[220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [261.6, 329.6, 392.0], [196.0, 246.9, 293.7]]  # Am F C G
n_beats = int(tl["duration"] / beat) + 1
for b in range(n_beats):
    s = int(b * beat * SR)
    if s >= N: break
    k = kick[:N - s]; music[s:s + len(k)] += (k * 0.55)[:, None]
    hs = int((b + 0.5) * beat * SR)
    if hs < N:
        h = rng.standard_normal(len(ht)) * np.exp(-ht * 70); h = (h - lowpass(h, 6000)) * 0.18
        h = h[:N - hs]; music[hs:hs + len(h), 0] += h * 0.8; music[hs:hs + len(h), 1] += h * 1.2
    if b % 4 == 0:
        ch = chords[(b // 4) % 4]; d = int(4 * beat * SR); t = np.arange(min(d, N - s)) / SR
        pad = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t + 0.5) for f in ch)
        pad *= env(len(t), 0.25, 0.5) * 0.045
        bass = np.sin(2 * np.pi * ch[0] / 2 * t) * env(len(t), 0.02, 0.3) * 0.12
        music[s:s + len(t), 0] += pad + bass; music[s:s + len(t), 1] += pad * 0.9 + bass
# entrada y salida suaves
fade = int(1.5 * SR); music[:int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))[:, None]; music[-fade:] *= np.linspace(1, 0, fade)[:, None]


def save(name, x):
    x = np.clip(x / max(1.0, np.abs(x).max() / 0.95), -1, 1)
    with wave.open(os.path.join(BUILD, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


save("sfx.wav", sfx)
save("music.wav", music)
print(f"OK: {len(events)} efectos, {tl['duration']:.1f}s")
