import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Guion } from "../src/modelo.ts";
import { correr, env, ErrorDeUso, estudio, huella, leerJson, python, textoCompleto } from "./comun.ts";
import { palabrasDeCaracteres, type Oida } from "./sincronia.ts";

const transcribir = (wav: string): Oida[] => JSON.parse(python("transcribir.py", [wav]).toString());

const aWav = (entrada: string, salida: string) =>
  correr("ffmpeg", ["-y", "-v", "error", "-i", entrada, "-ar", "48000", "-ac", "1", salida]);

const grabacion = (slug: string) =>
  ["wav", "m4a", "mp3", "aac"].map((e) => `proyectos/${slug}/voz.${e}`).find((r) => existsSync(r));

const conElevenLabs = async (texto: string, wav: string): Promise<Oida[]> => {
  const { modelo, ajustes } = estudio().voz.elevenlabs;
  const r = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${env("ELEVENLABS_VOICE_ID")}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": env("ELEVENLABS_API_KEY"), "content-type": "application/json" },
      body: JSON.stringify({ text: texto, model_id: modelo, voice_settings: ajustes }),
    },
  );
  if (!r.ok) throw new ErrorDeUso(`ElevenLabs respondió ${r.status}: ${await r.text()}`);
  const datos = (await r.json()) as { audio_base64: string; alignment: Parameters<typeof palabrasDeCaracteres>[0] };
  const mp3 = wav.replace(/wav$/, "mp3");
  writeFileSync(mp3, Buffer.from(datos.audio_base64, "base64"));
  aWav(mp3, wav);
  return palabrasDeCaracteres(datos.alignment);
};

/** Identifica la narración: si no cambia el texto ni la voz, no se genera (ni se paga) otra vez. */
export const claveVoz = (slug: string, guion: Guion) => {
  const { voz } = estudio();
  const base = [voz.proveedor, textoCompleto(guion)];
  if (voz.proveedor === "elevenlabs")
    return huella(...base, process.env.ELEVENLABS_VOICE_ID ?? "", JSON.stringify(voz.elevenlabs));
  if (voz.proveedor === "grabacion") {
    const g = grabacion(slug);
    if (!g) throw new ErrorDeUso(`Falta tu grabación: guárdala como proyectos/${slug}/voz.m4a (o wav, mp3, aac).`);
    return huella(...base, readFileSync(g));
  }
  return huella(...base, String(voz.velocidadLocal));
};

export const rutaVoz = (slug: string, clave: string) => `public/generado/${slug}/voz-${clave}.wav`;

export const generarVoz = async (slug: string, guion: Guion) => {
  const wav = rutaVoz(slug, claveVoz(slug, guion));
  const tiempos = wav.replace(/wav$/, "json");
  if (existsSync(tiempos)) return { wav, oidas: leerJson<Oida[]>(tiempos) };
  mkdirSync(`public/generado/${slug}`, { recursive: true });

  const { voz } = estudio();
  let oidas: Oida[];
  if (voz.proveedor === "elevenlabs") {
    oidas = await conElevenLabs(textoCompleto(guion), wav);
  } else {
    if (voz.proveedor === "grabacion") {
      aWav(grabacion(slug)!, wav);
    } else {
      const crudo = wav.replace(/wav$/, "crudo.wav");
      python("narrar.py", [crudo, String(voz.velocidadLocal)], { input: textoCompleto(guion) });
      aWav(crudo, wav);
    }
    oidas = transcribir(wav);
  }
  writeFileSync(tiempos, JSON.stringify(oidas));
  return { wav, oidas };
};

/** Volumen de la voz por fotograma, normalizado de 0 a 1. */
export const envolvente = (wav: string, fps: number) => {
  const hz = 16000;
  const pcm = correr("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-ar", String(hz), "-"]) as Buffer;
  const muestras = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length >> 1);
  const paso = hz / fps;
  const niveles = Array.from({ length: Math.ceil(muestras.length / paso) }, (_, f) => {
    const trozo = muestras.subarray(Math.floor(f * paso), Math.floor((f + 1) * paso));
    return Math.sqrt(trozo.reduce((s, v) => s + v * v, 0) / Math.max(1, trozo.length));
  });
  const maximo = Math.max(...niveles, 1);
  return niveles.map((n) => Math.round((n / maximo) * 1000) / 1000);
};
