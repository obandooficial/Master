"""Prepara los planos de un tráiler: ritmo, encuadre 1080x1920 y color.  Uso: planos_trailer.py proyectos/<nombre>

El recorte quita la franja superior del original. No se retoca nada dentro de la imagen.
"""
import concurrent.futures
import json
import pathlib
import subprocess
import sys

proyecto = pathlib.Path(sys.argv[1])
datos = json.loads((proyecto / "trailer.json").read_text())
salida = pathlib.Path("public/generado") / proyecto.name
salida.mkdir(parents=True, exist_ok=True)


def ritmo(tramos):
    """Expresión de setpts: cada tramo [hasta, factor] alarga el tiempo original por ese factor."""
    expresion, desde, acumulado = "", 0.0, 0.0
    for i, (hasta, factor) in enumerate(tramos):
        tramo = f"{acumulado}+(T-{desde})*{factor}"
        expresion += tramo if i == len(tramos) - 1 else f"if(lt(T,{hasta}),{tramo},"
        acumulado += (hasta - desde) * factor
        desde = hasta
    return "setpts='(" + expresion + ")" * (len(tramos) - 1) + ")/TB'"


def preparar(e):
    destino = salida / f"{e['id']}.mp4"
    ancho, alto, x, y = datos["recorte"]
    filtros = []
    if any(factor != 1 for _, factor in e["velocidad"]):
        # Fotogramas intermedios calculados por movimiento, para que la cámara lenta no vaya a tirones.
        filtros += [ritmo(e["velocidad"]), "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1"]
    filtros += [
        "tpad=stop_mode=clone:stop_duration=0.4",
        f"crop={ancho}:{alto}:{x}:{y}",
        "scale=1080:1920:flags=lanczos",
        "setsar=1",
        "unsharp=5:5:0.5:3:3:0",
        e["color"],
    ]
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", proyecto / "material" / e["clip"], "-vf", ",".join(filtros),
         "-an", "-r", "30", "-t", str(e["fin"] - e["ini"] + 0.2), "-c:v", "libx264", "-preset", "medium", "-crf", "12",
         "-g", "15", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", destino],
        check=True,
    )
    print(destino)


with concurrent.futures.ThreadPoolExecutor(4) as grupo:
    list(grupo.map(preparar, datos["escenas"]))
