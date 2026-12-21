#!/usr/bin/env python3
"""Genera la voz con ElevenLabs y los tiempos de cada palabra.

Uso:
  python3 tts.py            -> llama a ElevenLabs (la key la añade el proxy de la sesión)
  python3 tts.py --estimate -> sin voz: tiempos estimados para previsualizar la animación

Salida: build/voice.mp3 (si hay voz) y build/timeline.json
"""
import base64, json, os, re, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
os.makedirs(BUILD, exist_ok=True)

cfg = json.load(open(os.path.join(HERE, "script.json"), encoding="utf-8"))

# Palabras: (texto visible, es_clave, índice de segmento)
words = []
plain_parts = []
for si, seg in enumerate(cfg["segments"]):
    for tok in seg["text"].split():
        key = tok.startswith("*") or "*" in tok
        clean = tok.replace("*", "")
        words.append({"w": clean, "key": key, "seg": si})
    plain_parts.append(" ".join(w["w"] for w in words if w["seg"] == si))
plain = " ".join(plain_parts)

LEAD = 0.35  # silencio inicial (s)


def estimate():
    t = LEAD
    for w in words:
        dur = 0.17 + 0.055 * len(w["w"])
        w["start"], w["end"] = round(t, 3), round(t + dur, 3)
        t += dur + 0.04
        if re.search(r"[.?!…]$", w["w"]):
            t += 0.38
        elif w["w"].endswith((",", ":")):
            t += 0.18
    return t + 0.8


def eleven():
    v = cfg["voice"]
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{v['voice_id']}/with-timestamps?output_format=mp3_44100_128"
    body = json.dumps({"text": plain, "model_id": v["model_id"], "voice_settings": v["voice_settings"]}).encode()
    req = urllib.request.Request(url, data=body, method="POST", headers={
        "Content-Type": "application/json",
        # El proxy de la sesión sustituye este valor por la key real guardada.
        "xi-api-key": "proxy-injected",
    })
    with urllib.request.urlopen(req, timeout=180) as r:
        d = json.load(r)
    audio = base64.b64decode(d["audio_base64"])
    raw = os.path.join(BUILD, "voice_raw.mp3")
    open(raw, "wb").write(audio)
    al = d["alignment"]
    chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    assert "".join(chars) == plain, "la alineación no coincide con el texto"
    # Recorre el texto carácter a carácter para sacar inicio/fin de cada palabra
    pos = 0
    for w in words:
        start = plain.index(w["w"], pos)
        end = start + len(w["w"]) - 1
        w["start"] = round(st[start] + LEAD, 3)
        w["end"] = round(en[end] + LEAD, 3)
        pos = end + 1
    # Añade el silencio inicial y un poco de cola
    out = os.path.join(BUILD, "voice.mp3")
    os.system(f'ffmpeg -v error -y -f lavfi -t {LEAD} -i anullsrc=r=44100:cl=mono -i "{raw}" '
              f'-filter_complex "[0][1]concat=n=2:v=0:a=1,apad=pad_dur=1.0" -c:a libmp3lame -b:a 192k "{out}"')
    return words[-1]["end"] + 1.0


if "--estimate" in sys.argv:
    total = estimate()
    has_voice = False
else:
    total = eleven()
    has_voice = True

segs = []
for si, seg in enumerate(cfg["segments"]):
    ws = [w for w in words if w["seg"] == si]
    segs.append({"scene": seg["scene"], "start": ws[0]["start"], "end": ws[-1]["end"]})

json.dump({"duration": round(total, 3), "has_voice": has_voice, "words": words, "segments": segs},
          open(os.path.join(BUILD, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"OK: {len(words)} palabras, {total:.1f}s, voz={'sí' if has_voice else 'no (estimada)'}")
