#!/usr/bin/env bash
# Monta un tráiler a partir de proyectos/<nombre>/trailer.json, material/ y audio/.
# Uso: npm run trailer -- <nombre> [--sin-planos]   (--sin-planos reutiliza los planos ya preparados)
set -euo pipefail
cd "$(dirname "$0")/.."
nombre="${1:?Falta el nombre del proyecto}"
proyecto="proyectos/$nombre"
generado="public/generado/$nombre"
mkdir -p "$generado" salida

[ "${2:-}" = "--sin-planos" ] || python3 herramientas/planos_trailer.py "$proyecto"
python3 herramientas/mezclar_trailer.py "$proyecto"
cp "$proyecto/trailer.json" "$generado/"

imagen=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["cta"]["imagen"] or "")' "$proyecto/trailer.json")
if [ -n "$imagen" ]; then
  cp "$proyecto/material/$imagen" "$generado/"
else
  ultima=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["escenas"][-1]["id"])' "$proyecto/trailer.json")
  ffmpeg -v error -y -sseof -0.5 -i "$generado/$ultima.mp4" -frames:v 1 "$generado/cierre.png"
fi

CON_BITRATE=1 npx remotion render Trailer "salida/$nombre.mp4" --props="{\"slug\":\"$nombre\"}" \
  --video-bitrate=17M --audio-bitrate=320k --jpeg-quality=95 --concurrency=4
