"""Recorta a la persona de una foto y la encuadra en un lienzo vertical de 1080x1920.

Uso: recortar.py foto.png carpeta_salida [x0 y0 x1 y1]
Escribe avatar.png (transparente) y avatar-verde.png (lo que se envía a la API de avatar).
No retoca la cara: solo separa el fondo y escala.
"""
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image
from scipy import ndimage as nd

ANCHO, ALTO = 1080, 1920
ALTO_CABEZA = 330  # Píxel del lienzo donde empieza el pelo. Avatar.tsx cuenta con este valor.

foto = Image.open(sys.argv[1]).convert("RGB")
if len(sys.argv) > 3:
    foto = foto.crop(tuple(int(v) for v in sys.argv[3:7]))
rgb = np.asarray(foto).astype(np.float32) / 255

# 1. Silueta aproximada con u2net.
peq = np.asarray(foto.resize((320, 320), Image.LANCZOS)).astype(np.float32) / 255
ent = ((peq - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
red = ort.InferenceSession(".modelos/u2net_human_seg.onnx", providers=["CPUExecutionProvider"])
sal = red.run(None, {red.get_inputs()[0].name: ent})[0][0, 0]
sal = (sal - sal.min()) / (sal.max() - sal.min())
alfa = np.asarray(Image.fromarray((sal * 255).astype(np.uint8)).resize(foto.size, Image.BICUBIC)) / 255.0

# 2. Con fondo de estudio claro, el borde (sobre todo el pelo) se saca de la propia foto.
borde = np.concatenate([rgb[:8].reshape(-1, 3), rgb[: rgb.shape[0] // 3, :6].reshape(-1, 3)])
fondo = np.median(borde, axis=0)
if fondo.min() > 0.8 and borde.std(axis=0).max() < 0.05:
    dist = np.abs(rgb - fondo).max(axis=2)
    marcas, _ = nd.label(dist < 0.06)
    exteriores = np.unique(np.concatenate([marcas[0], marcas[:, 0], marcas[:, -1]]))
    fuera = np.isin(marcas, exteriores[exteriores > 0])
    # Huecos de fondo encerrados entre rizos: rodeados de oscuro y cerca del contorno.
    pelo = nd.minimum_filter(rgb.mean(axis=2), 15) < 0.25
    fuera |= (dist < 0.12) & pelo & nd.binary_dilation(fuera, iterations=40) & ~nd.binary_dilation(
        rgb.max(axis=2) - rgb.min(axis=2) > 0.2, iterations=3
    )
    dentro = nd.binary_erosion(nd.binary_fill_holes(~fuera), iterations=2)
    lum = rgb.mean(axis=2)
    # Pelo y ropa oscuros sobre blanco: cuanto más claro el píxel, más fondo deja pasar.
    # El color local se estima con el mínimo del entorno, así la piel del borde sigue opaca.
    local = nd.gaussian_filter(nd.minimum_filter(lum, 9), 2)
    mate = np.clip((fondo.mean() - lum) / np.maximum(fondo.mean() - local, 0.15), 0, 1)
    # La piel tiene color y el pelo sobre blanco es gris: solo el gris puede dejar pasar fondo.
    color = nd.gaussian_filter(rgb.max(axis=2) - rgb.min(axis=2), 1)
    mate = np.where((color > 0.1) | (lum < 0.2), 1.0, mate)
    # En los dos píxeles del contorno de la piel, el blanco mezclado baja la saturación.
    contorno = nd.binary_dilation(fuera, iterations=2) & ~fuera & (nd.maximum_filter(color, 9) > 0.2) & (local > 0.3)
    mate = np.where(contorno, np.clip(color / nd.maximum_filter(color, 9), 0, 1) ** 1.5, mate)
    cerca = nd.binary_dilation(fuera, iterations=22)
    oscuro = local < 0.35
    alfa = np.where(fuera, np.minimum(mate, 0.6) * (dist > 0.03), np.where(dentro & ~(cerca & oscuro), 1.0, mate))
    alfa = np.where(alfa < 0.06, 0, alfa)
    islas, n = nd.label(alfa > 0.1)
    if n > 1:
        tam = nd.sum_labels(np.ones_like(alfa), islas, np.arange(n + 1))
        alfa = np.where((islas > 0) & (tam[islas] < tam[1:].max()), 0, alfa)
    # Quita del color la parte de fondo que se colaba, para que no quede halo blanco.
    a = np.maximum(alfa, 0.08)[..., None]
    rgb = np.where(alfa[..., None] < 0.999, np.clip((rgb - fondo * (1 - a)) / a, 0, 1), rgb)

# 3. Encuadre: ocupa todo el ancho y el pelo empieza en ALTO_CABEZA.
rgba = Image.fromarray((np.dstack([rgb, alfa]) * 255).round().astype(np.uint8), "RGBA")
escala = ANCHO / rgba.width
rgba = rgba.resize((ANCHO, round(rgba.height * escala)), Image.LANCZOS)
filas = np.where((np.asarray(rgba)[..., 3] > 128).sum(axis=1) > 20)[0]
y = ALTO_CABEZA - int(filas[0])
if y + rgba.height < ALTO:
    y = ALTO - rgba.height
lienzo = Image.new("RGBA", (ANCHO, ALTO), (0, 0, 0, 0))
lienzo.paste(rgba, (0, y))

destino = Path(sys.argv[2])
destino.mkdir(parents=True, exist_ok=True)
lienzo.save(destino / "avatar.png")
verde = Image.new("RGBA", (ANCHO, ALTO), (0, 200, 60, 255))
verde.alpha_composite(lienzo)
verde.convert("RGB").save(destino / "avatar-verde.png")
print(f"Foto de {foto.width}x{foto.height} px, ampliada {escala:.1f}x")
