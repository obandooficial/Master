#!/usr/bin/env python3
"""Efectos de sonido cinemáticos + banda sonora sintetizada para el vídeo.

Lee build/sfx_events.json (instantes y tipos de efecto que exporta la animación)
y build/timeline.json (para saber dónde empieza cada escena y cambiar la música).
Escribe build/sfx.wav y build/music.wav. Todo se genera aquí con numpy.
"""
import json, os, wave
import numpy as np

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
rng = np.random.default_rng(11)

tl = json.load(open(os.path.join(BUILD, "timeline.json"), encoding="utf-8"))
events = json.load(open(os.path.join(BUILD, "sfx_events.json"), encoding="utf-8"))
DUR = tl["duration"]
N = int((DUR + 1.5) * SR)
seg_start = {s["scene"]: s["start"] for s in tl["segments"]}


def tt(d):
    return np.arange(int(d * SR)) / SR


def lowpass(x, cut):
    cut = np.broadcast_to(np.asarray(cut, dtype=float), x.shape)
    a = np.exp(-2 * np.pi * np.minimum(cut, SR / 2.2) / SR)
    y = np.empty_like(x); prev = 0.0
    for i in range(len(x)):
        prev = (1 - a[i]) * x[i] + a[i] * prev
        y[i] = prev
    return y


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def reverb(x, decay=1.4, mix=0.35):
    """Cola de reverberación sencilla: convolución con ruido que decae."""
    n = int(decay * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / decay))
    ir = lowpass(ir, 3500)
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:L]  # convolución rápida (FFT)
    wet = norm(wet) * np.abs(x).max()
    out = np.zeros(L); out[: len(x)] += x
    return out * (1 - mix) + wet * mix


# ---------------- banco de efectos ----------------
def whoosh(d=0.6, lo=250, hi=6000):
    n = int(d * SR); x = rng.standard_normal(n)
    sweep = np.concatenate([np.geomspace(lo, hi, n // 2), np.geomspace(hi, lo, n - n // 2)])
    y = lowpass(x, sweep) - lowpass(x, sweep / 6)
    return norm(y) * np.sin(np.linspace(0, np.pi, n)) ** 1.5


def hit():
    t = tt(1.2)
    f = 42 + 110 * np.exp(-t * 16)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.5)
    crack = lowpass(rng.standard_normal(len(t)), 3000) * np.exp(-t * 35) * 1.2
    return reverb(np.tanh((body + crack) * 2.2) / np.tanh(2.2), 1.8, 0.3)


def braam(d=2.6):
    t = tt(d)
    sig = np.zeros_like(t)
    for f, a in [(55, 1), (55.4, .8), (82.4, .6), (110, .5), (164.8, .25)]:
        ph = 2 * np.pi * f * t
        sig += a * (2 * (ph / (2 * np.pi) % 1) - 1)  # sierra
    sig = lowpass(sig, 200 + 1400 * np.exp(-t * 1.2))
    env = np.minimum(1, t / 0.06) * np.exp(-t * 0.9)
    return reverb(norm(np.tanh(sig * 1.5)) * env, 2.2, 0.35)


def subdrop(d=1.4):
    t = tt(d)
    f = 90 * np.exp(-t * 2.2) + 28
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)


def riser(d=1.8):
    t = tt(d)
    f = np.geomspace(150, 1600, len(t))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.15
    return (tone + whoosh(d, 300, 9000)[: len(t)] * 0.7) * (t / d) ** 2.2


def stamp():
    t = tt(0.5)
    thud = np.sin(2 * np.pi * np.cumsum(70 + 160 * np.exp(-t * 40)) / SR) * np.exp(-t * 14)
    slap = lowpass(rng.standard_normal(len(t)), 5000) * np.exp(-t * 60)
    return reverb(norm(thud + slap * 0.8), 0.6, 0.2)


def clang():
    t = tt(2.2)
    s = sum(np.sin(2 * np.pi * f * t + p) * np.exp(-t * dcy) * a
            for f, a, dcy, p in [(180, 1, 2.2, 0), (263, .8, 2.8, 1), (417, .6, 3.5, 2), (611, .45, 4, .5), (889, .3, 5, 1.3)])
    s += rng.standard_normal(len(t)) * np.exp(-t * 40) * 0.6
    return reverb(norm(s), 1.6, 0.3)


def glitch():
    out = np.zeros(int(0.45 * SR))
    pos = 0
    while pos < len(out) - 2000:
        n = int(rng.uniform(0.015, 0.05) * SR)
        f = rng.uniform(200, 3000)
        seg = np.sign(np.sin(2 * np.pi * f * np.arange(n) / SR)) * 0.5 + rng.standard_normal(n) * 0.4
        seg = np.round(seg * 4) / 4  # "bitcrush"
        out[pos:pos + n] += seg[: len(out) - pos] * rng.uniform(0.4, 1)
        pos += n + int(rng.uniform(0, 0.02) * SR)
    return out * 0.6


def tick():
    t = tt(0.03)
    x = rng.standard_normal(len(t)) * np.exp(-t * 220)
    return (x - lowpass(x, 3000)) * 0.9


def coin():
    t = tt(0.5)
    return (np.sin(2 * np.pi * 1975 * t) + .6 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 9) * 0.5


def clap():  # claqueta
    t = tt(0.4)
    x = rng.standard_normal(len(t)) * np.exp(-t * 90)
    wood = np.sin(2 * np.pi * 900 * t) * np.exp(-t * 50)
    return reverb(norm(x + wood), 0.8, 0.25)


def pop():
    t = tt(0.12)
    return np.sin(2 * np.pi * np.cumsum(500 + 900 * t / t[-1]) / SR) * np.exp(-t * 38)


def swoosh():
    return whoosh(0.3, 700, 7000) * 0.8


def shimmer():
    out = np.zeros(int(1.6 * SR))
    for i, f in enumerate([1318, 1661, 1975, 2637, 2217, 3135, 2637]):
        t = tt(0.9); s = int(i * 0.07 * SR)
        out[s:s + len(t)] += np.sin(2 * np.pi * f * t) * np.exp(-t * 5) * 0.3
    return reverb(out, 1.5, 0.4)


def heartbeat():
    out = np.zeros(int(0.9 * SR))
    for s0, a in [(0, 1), (0.22, .7)]:
        t = tt(0.25); s = int(s0 * SR)
        out[s:s + len(t)] += np.sin(2 * np.pi * np.cumsum(45 + 40 * np.exp(-t * 30)) / SR) * np.exp(-t * 18) * a
    return out


def ding():
    t = tt(1.0)
    return (np.sin(2 * np.pi * 1318.5 * t) + 0.6 * np.sin(2 * np.pi * 1975.5 * t)) * np.exp(-t * 5) * 0.5


def click():
    t = tt(0.06)
    return np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 120)


BANK = {"whoosh": whoosh, "hit": hit, "braam": braam, "subdrop": subdrop, "riser": riser, "stamp": stamp,
        "clang": clang, "glitch": glitch, "tick": tick, "coin": coin, "clap": clap, "pop": pop,
        "swoosh": swoosh, "shimmer": shimmer, "heartbeat": heartbeat, "ding": ding, "click": click}
GAIN = {"whoosh": .55, "hit": .9, "braam": .75, "subdrop": .8, "riser": .5, "stamp": .8, "clang": .6,
        "glitch": .45, "tick": .3, "coin": .3, "clap": .7, "pop": .4, "swoosh": .4, "shimmer": .45,
        "heartbeat": .7, "ding": .35, "click": .6}
VARY = {"whoosh", "swoosh", "tick", "glitch", "stamp"}
cache = {}

sfx = np.zeros((N, 2))
for i, e in enumerate(events):
    typ = e["type"]
    if typ not in cache or typ in VARY:
        cache[typ] = BANK[typ]()
    s = cache[typ] * GAIN[typ] * e.get("gain", 1)
    start = int(e["t"] * SR)
    if start >= N or start < 0: continue
    s = s[: N - start]
    pan = np.sin(i * 1.7) * 0.3
    sfx[start:start + len(s), 0] += s * (1 - pan)
    sfx[start:start + len(s), 1] += s * (1 + pan)

# ---------------- banda sonora ----------------
# Secciones: oscura (intro→rechazo), esperanza (ayuda→oscar), regreso del villano, final épico.
BPM = 96; beat = 60 / BPM
dark = [[73.4, 110, 146.8, 174.6], [58.3, 116.5, 146.8, 174.6], [65.4, 98, 130.8, 155.6], [55, 110, 138.6, 164.8]]   # Dm Bb Cm A
hope = [[73.4, 110, 146.8, 185], [61.7, 123.5, 155.6, 185], [49, 98, 123.5, 146.8], [55, 110, 138.6, 164.8]]      # D Bm G A
t_hope = seg_start.get("help", DUR) - 0.3
t_vill = None
for w in tl["words"]:
    if w["w"].lower().startswith("vuelve"):
        t_vill = w["start"]
t_final = seg_start.get("outro", DUR)

music = np.zeros((N, 2))
n_beats = int(DUR / beat) + 2


def section(t):
    if t < t_hope: return "dark"
    if t_vill and t_vill <= t < t_final: return "villain"
    if t >= t_final: return "final"
    return "hope"


kt = tt(0.6)
boom = np.sin(2 * np.pi * np.cumsum(40 + 70 * np.exp(-kt * 22)) / SR) * np.exp(-kt * 6)
for b in range(n_beats):
    t0 = b * beat; s = int(t0 * SR)
    if s >= N: break
    sec = section(t0)
    chords = dark if sec in ("dark", "villain") else hope
    bar = b // 4
    ch = chords[bar % 4]
    # pulso de corcheas en el bajo (ostinato)
    for half in (0, 0.5):
        ps = int((t0 + half * beat) * SR); d = int(0.5 * beat * SR); t = np.arange(min(d, N - ps)) / SR
        if len(t) == 0: continue
        f = ch[0] * (2 if half else 1)
        note = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 7)
        amp = {"dark": .10, "hope": .09, "villain": .14, "final": .12}[sec]
        music[ps:ps + len(t)] += (note * amp)[:, None]
    # tambor grave al inicio de cada compás (más denso en villano/final)
    if b % 4 == 0 or (sec in ("villain", "final") and b % 2 == 0):
        k = boom[: N - s] * (0.5 if sec == "hope" else 0.7)
        music[s:s + len(k)] += k[:, None]
    # colchón de acordes
    if b % 4 == 0:
        d = int(4 * beat * SR); t = np.arange(min(d, N - s)) / SR
        pad = sum(np.sin(2 * np.pi * f * t + i) + 0.25 * np.sin(2 * np.pi * f * 2.003 * t) for i, f in enumerate(ch[1:]))
        env = np.minimum(1, t / 0.6) * np.minimum(1, (len(t) / SR - t) / 0.6)
        amp = {"dark": .03, "hope": .04, "villain": .035, "final": .045}[sec]
        music[s:s + len(t), 0] += pad * env * amp
        music[s:s + len(t), 1] += pad * env * amp * 0.9
    # campanitas arriba en la parte de esperanza
    if sec in ("hope", "final") and b % 2 == 1:
        t = tt(0.8); f = ch[1] * 4
        bell = np.sin(2 * np.pi * f * t) * np.exp(-t * 4) * 0.025
        bell = bell[: N - s]; music[s:s + len(bell), 1] += bell; music[s:s + len(bell), 0] += bell * .6

fade = int(2 * SR)
music[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))[:, None]
music[-fade:] *= np.linspace(1, 0, fade)[:, None]


def save(name, x):
    x = np.clip(x / max(1.0, np.abs(x).max() / 0.95), -1, 1)
    with wave.open(os.path.join(BUILD, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


save("sfx.wav", sfx)
save("music.wav", music)
print(f"OK: {len(events)} efectos, música {DUR:.1f}s (esperanza desde {t_hope:.1f}s, villano {t_vill})")
