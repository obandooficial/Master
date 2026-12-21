#!/usr/bin/env python3
"""Usa una voz ya generada (p. ej. con el conector de ElevenLabs) y sus tiempos por palabra.

Entrada: build/voice_raw.mp3 y build/voice_words.txt ("inicio fin;inicio fin;..." en segundos,
una pareja por palabra del guion, en orden). Salida: build/voice.mp3 y build/timeline.json.
"""
import json, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); BUILD = os.path.join(HERE, "build")
cfg = json.load(open(os.path.join(HERE, "script.json"), encoding="utf-8"))
LEAD = 0.35
words = []
for si, seg in enumerate(cfg["segments"]):
    for tok in seg["text"].split():
        words.append({"w": tok.replace("*", ""), "key": "*" in tok, "seg": si})
pairs = [p.split() for p in open(os.path.join(BUILD, "voice_words.txt")).read().strip().split(";")]
assert len(pairs) == len(words), f"{len(pairs)} tiempos para {len(words)} palabras"
for w, (a, b) in zip(words, pairs):
    w["start"], w["end"] = round(float(a) + LEAD, 3), round(float(b) + LEAD, 3)
raw, out = os.path.join(BUILD, "voice_raw.mp3"), os.path.join(BUILD, "voice.mp3")
subprocess.run(f'ffmpeg -v error -y -f lavfi -t {LEAD} -i anullsrc=r=44100:cl=mono -i "{raw}" '
               f'-filter_complex "[1]aresample=44100,aformat=channel_layouts=mono[v];[0][v]concat=n=2:v=0:a=1,apad=pad_dur=1.2" '
               f'-c:a libmp3lame -b:a 192k "{out}"', shell=True, check=True)
total = words[-1]["end"] + 1.2
segs = []
for si, seg in enumerate(cfg["segments"]):
    ws = [w for w in words if w["seg"] == si]
    segs.append({"scene": seg["scene"], "start": ws[0]["start"], "end": ws[-1]["end"]})
json.dump({"duration": round(total, 3), "has_voice": True, "words": words, "segments": segs},
          open(os.path.join(BUILD, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"OK: {len(words)} palabras, {total:.1f}s con voz")
