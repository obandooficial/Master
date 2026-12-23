#!/usr/bin/env bash
# Instala las herramientas gratuitas que corren en tu equipo: voz provisional,
# reconocimiento de voz (para sincronizar palabra por palabra) y recorte de la foto.
# Ocupa alrededor de 1 GB. Se puede repetir sin problema.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -d .venv-local ] || python3 -m venv .venv-local
.venv-local/bin/pip install -q piper-tts sherpa-onnx soundfile scipy pillow onnxruntime

mkdir -p .modelos
BASE=https://github.com/k2-fsa/sherpa-onnx/releases/download
bajar() { # carpeta, url
  [ -d ".modelos/$1" ] && return
  echo "Descargando $1..."
  curl -fL --progress-bar "$2" -o ".modelos/$1.tar.bz2"
  tar xjf ".modelos/$1.tar.bz2" -C .modelos
  rm ".modelos/$1.tar.bz2"
}
bajar vits-piper-es_MX-claude-high "$BASE/tts-models/vits-piper-es_MX-claude-high.tar.bz2"
bajar sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8 "$BASE/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2"
if [ ! -f .modelos/u2net_human_seg.onnx ]; then
  curl -fL --progress-bar https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net_human_seg.onnx \
    -o .modelos/u2net_human_seg.onnx.parcial
  mv .modelos/u2net_human_seg.onnx.parcial .modelos/u2net_human_seg.onnx
fi
if [ ! -f .modelos/rvm_mobilenetv3_fp32.onnx ]; then
  curl -fL --progress-bar https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx \
    -o .modelos/rvm_mobilenetv3_fp32.onnx.parcial
  mv .modelos/rvm_mobilenetv3_fp32.onnx.parcial .modelos/rvm_mobilenetv3_fp32.onnx
fi
echo "Listo."
