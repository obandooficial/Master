#!/usr/bin/env bash
# Genera el vídeo completo: voz (ElevenLabs) -> tiempos por palabra -> animación -> MP4
set -e
cd "$(dirname "$0")"
python3 tts.py "$@"      # añade --estimate para probar sin voz
node render.js
echo "Vídeo en build/video.mp4"
