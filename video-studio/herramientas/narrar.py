"""Voz provisional gratuita. Lee el texto por la entrada estándar.  Uso: narrar.py salida.wav velocidad"""
import sys
import wave

from piper_tts import PiperVoice, SynthesisConfig

salida, velocidad = sys.argv[1], float(sys.argv[2])
voz = PiperVoice.load(".modelos/vits-piper-es_MX-claude-high/es_MX-claude-high.onnx")
with wave.open(salida, "wb") as w:
    voz.synthesize_wav(sys.stdin.read(), w, SynthesisConfig(length_scale=1 / velocidad, sentence_silence=0.18))
