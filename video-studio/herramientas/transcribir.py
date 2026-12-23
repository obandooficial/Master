"""Transcribe un WAV y escribe [{texto, ini, fin}] en JSON por la salida estándar.  Uso: transcribir.py audio.wav"""
import json
import sys

import sherpa_onnx
import soundfile

m = ".modelos/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8/"
rec = sherpa_onnx.OfflineRecognizer.from_transducer(
    encoder=m + "encoder.int8.onnx",
    decoder=m + "decoder.int8.onnx",
    joiner=m + "joiner.int8.onnx",
    tokens=m + "tokens.txt",
    num_threads=4,
    model_type="nemo_transducer",
)
audio, hz = soundfile.read(sys.argv[1], dtype="float32", always_2d=True)
audio = audio.mean(axis=1)
s = rec.create_stream()
s.accept_waveform(hz, audio)
rec.decode_stream(s)

palabras = []
for token, t in zip(s.result.tokens, s.result.timestamps):
    if token.startswith((" ", "\u2581")) or not palabras:
        palabras.append({"texto": token.strip(" \u2581"), "ini": t, "fin": t + 0.12})
    else:
        palabras[-1]["texto"] += token
        if any(c.isalnum() for c in token):
            palabras[-1]["fin"] = t + 0.12
json.dump(palabras, sys.stdout, ensure_ascii=False)
