"""Separa a la persona de un vídeo ya grabado en su sitio, para poder poner letras detrás.

Uso: silueta.py plano.mp4 salida.webm
Escribe un WebM con transparencia a 30 fps. Usa Robust Video Matting en tu equipo, sin coste.
"""
import subprocess
import sys

import numpy as np
import onnxruntime as ort

ANCHO, ALTO, FPS = 1080, 1920, 30
entrada, salida = sys.argv[1:3]

leer = subprocess.Popen(
    ["ffmpeg", "-v", "error", "-i", entrada, "-vf", f"fps={FPS},scale={ANCHO}:{ALTO}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
    stdout=subprocess.PIPE,
)
escribir = subprocess.Popen(
    ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{ANCHO}x{ALTO}", "-r", str(FPS), "-i", "-",
     "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-crf", "22", "-b:v", "0", "-row-mt", "1",
     "-deadline", "realtime", "-cpu-used", "6", "-auto-alt-ref", "0", salida],
    stdin=subprocess.PIPE,
)
red = ort.InferenceSession(".modelos/rvm_mobilenetv3_fp32.onnx", providers=["CPUExecutionProvider"])
memoria = [np.zeros((1, 1, 1, 1), np.float32)] * 4
escala = np.array([0.3], np.float32)

primero = True
while len(crudo := leer.stdout.read(ANCHO * ALTO * 3)) == ANCHO * ALTO * 3:
    rgb = np.frombuffer(crudo, np.uint8).reshape(ALTO, ANCHO, 3)
    src = rgb.transpose(2, 0, 1)[None].astype(np.float32) / 255
    # El primer fotograma se pasa varias veces para que la red llegue con memoria.
    for _ in range(4 if primero else 1):
        _, alfa, *memoria = red.run(None, {"src": src, "r1i": memoria[0], "r2i": memoria[1], "r3i": memoria[2], "r4i": memoria[3], "downsample_ratio": escala})
    primero = False
    # Se conserva el color original del plano: así la persona coincide con el fondo que tiene debajo.
    escribir.stdin.write(np.dstack([rgb, (alfa[0, 0] * 255).round().astype(np.uint8)]).tobytes())

escribir.stdin.close()
if leer.wait() or escribir.wait():
    sys.exit("ffmpeg falló al separar la silueta")
