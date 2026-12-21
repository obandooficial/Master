# Vídeo animado: 5 negocios para emprender en 2027

Vídeo vertical (1080x1920, 30 fps) con voz de ElevenLabs, subtítulos palabra a palabra
(palabra clave resaltada en un recuadro) e ilustraciones animadas por escena.

## Archivos
- `script.json` — guion. Las palabras entre `*asteriscos*` salen resaltadas. Aquí también se elige la voz (`voice_id`).
- `tts.py` — pide la voz a ElevenLabs con tiempos por carácter y crea `build/voice.mp3` + `build/timeline.json`.
- `scene.html` — la animación (fondo, escenas, subtítulos). Todo se dibuja a partir del tiempo `t`.
- `render.js` — captura cada fotograma con Playwright y lo une con la voz usando ffmpeg.

## Generar
```bash
./make.sh              # con voz de ElevenLabs
./make.sh --estimate   # sin voz, para revisar la animación
node render.js --stills 5,20,40   # capturas sueltas para revisar
```

La key de ElevenLabs no está en el código: en la sesión en la nube la añade el proxy.
Necesita los permisos **Text to Speech** y **Voices (read)**.

## Voz con el conector de ElevenLabs
Si la voz se genera con el conector (voz "Isaac", modelo eleven_multilingual_v2), guarda el MP3 como
`build/voice_raw.mp3` y los tiempos por palabra en `build/voice_words.txt` (copia en `voice_words.txt`), y luego:
```bash
python3 import_voice.py && node render.js
```
