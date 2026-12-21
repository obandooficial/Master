# ¿Sabías qué? — El villano al que nadie quería contratar

Short vertical (1080x1920, 30 fps) de la serie **¿Sabías qué?**: avatares blancos articulados,
transiciones cinemáticas (barrido, zoom, glitch, destello) con efecto de sonido en cada una,
voz de ElevenLabs ("George - Cinematic Narrator"), subtítulos palabra a palabra y banda sonora sintetizada.

## Archivos
- `script.json` — guion por escenas (`*palabra*` = resaltada).
- `scene.html` — animación: avatares, escenas, transiciones, subtítulos y lista de efectos de sonido (`sfxEvents`).
- `sfx.py` — sintetiza los efectos (golpes, braams, whooshes, sellos, metal, glitch…) y la música por secciones.
- `import_voice.py` — importa la voz generada con el conector y sus tiempos (`voice_words.txt`).
- `render.js` — renderiza fotograma a fotograma y mezcla voz + efectos + música.

## Generar
```bash
cp voice_words.txt build/   # y build/voice_raw.mp3 con la voz
python3 import_voice.py && node render.js
```
Para cambiar el @ de la marca, edita los elementos con clase `brandName` en `scene.html`.

Fuentes de los datos: Variety, Deadline y The Hollywood Reporter (taquilla de Avengers: Doomsday, dic. 2026).
