"""Mezcla voz, música y efectos de un tráiler en public/generado/<nombre>/mezcla.wav.  Uso: mezclar_trailer.py proyectos/<nombre>

Los `db` de los efectos son el pico al que quedan. El `volumen` de la música son puntos [segundo del vídeo, dB sobre el original].
"""
import json
import pathlib
import subprocess
import sys

import numpy as np

HZ = 48000
proyecto = pathlib.Path(sys.argv[1])
datos = json.loads((proyecto / "trailer.json").read_text())
salida = pathlib.Path("public/generado") / proyecto.name
total = int(datos["duracion"] * HZ)
ganancia = lambda db: 10 ** (db / 20)


def cargar(nombre, tono=1.0):
    crudo = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", proyecto / "audio" / (nombre if "." in nombre else f"{nombre}.mp3"), "-af", f"aresample={HZ},asetrate={int(HZ * tono)},aresample={HZ}",
         "-ac", "2", "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(crudo, "f4").reshape(-1, 2).copy()


def fundir(x, entra, sale):
    a, b = max(1, int(entra * HZ)), max(1, int(sale * HZ))
    x[:a] *= np.linspace(0, 1, a)[:, None]
    x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x


def poner(pista, x, en):
    i = int(en * HZ)
    x = x[: max(0, total - i)]
    pista[i : i + len(x)] += x


voz, musica, efectos = (np.zeros((total, 2), "f4") for _ in range(3))

narracion = cargar("voz")
for f in datos["voz"]:
    poner(voz, fundir(narracion[int(f["de"] * HZ) : int(f["a"] * HZ)].copy(), 0.012, 0.03), f["en"])

for m in datos["musica"]:
    trozo = cargar(m["archivo"])[int(m["de"] * HZ) : int(m["a"] * HZ)].copy()
    t = m["en"] + np.arange(len(trozo)) / HZ
    curva = np.interp(t, *zip(*m["volumen"])).astype("f4")
    poner(musica, fundir(trozo, m["entra"], m["sale"]) * ganancia(curva)[:, None], m["en"])

for e in datos["efectos"]:
    x = cargar(e["archivo"], e.get("tono", 1.0))
    poner(efectos, fundir(x / np.abs(x).max() * ganancia(e["db"]), 0.004, 0.05), e["en"])

# Atenuación: la música baja 11 dB y los efectos 4 dB mientras suena la voz.
bloque = HZ // 100
nivel = np.sqrt((voz.mean(1)[: total // bloque * bloque].reshape(-1, bloque) ** 2).mean(1))
baja, estado = np.zeros(len(nivel)), 0.0
for i, n in enumerate(nivel):
    meta = 1.0 if n > 0.012 else 0.0
    estado += (meta - estado) * (0.25 if meta > estado else 0.045)
    baja[i] = estado
baja = np.interp(np.arange(total), np.arange(len(baja)) * bloque, baja)[:, None]
mezcla = voz * 1.25 + musica * ganancia(-11 * baja) + efectos * ganancia(-4 * baja)
mezcla[-int(0.45 * HZ) :] *= np.linspace(1, 0, int(0.45 * HZ))[:, None]

fondo = musica * ganancia(-11 * baja) + efectos * ganancia(-4 * baja)
habla = np.repeat(nivel > 0.012, bloque)
rms = lambda x: 20 * np.log10(np.sqrt((x[: len(habla)][habla] ** 2).mean()))
print(f"Durante la narración, la voz queda {rms(voz * 1.25) - rms(fondo):.1f} dB por encima del fondo")

salida.mkdir(parents=True, exist_ok=True)
destino = salida / "mezcla.wav"
crudo = ["ffmpeg", "-hide_banner", "-y", "-f", "f32le", "-ar", str(HZ), "-ac", "2", "-i", "-"]
datos_audio = mezcla.astype("f4").tobytes()
medida = subprocess.run([*crudo, "-af", "ebur128", "-f", "null", "-"], input=datos_audio, check=True, capture_output=True).stderr.decode()
sonoridad = float(medida.rsplit("I:", 1)[1].split("LUFS")[0])
# Ganancia fija y limitador: conserva el silencio dramático, que una normalización dinámica taparía.
subprocess.run(
    [*crudo, "-af", f"volume={-14 - sonoridad}dB,alimiter=limit=0.8:attack=3:release=80:level=false", "-c:a", "pcm_s16le", destino],
    input=datos_audio, check=True, capture_output=True)
print(f"{destino} (de {sonoridad} a unos -14 LUFS)")
