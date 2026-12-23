import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { basename } from "node:path";
import { parseArgs } from "node:util";
import { ALTO, ANCHO, FPS, type Montaje } from "../src/modelo.ts";
import { generarAudioBase } from "./audio-base.ts";
import { FOTO, generarAvatar, segundosPendientes } from "./avatar.ts";
import { correr, duracionDe, ejecutar, ErrorDeUso, estudio, leerGuion } from "./comun.ts";
import { costeAvatar, costeVoz, segundosEstimados } from "./coste.ts";
import { alinear, cortarTomas, tramosDeAvatar } from "./sincronia.ts";
import { prepararPlanos } from "./planos.ts";
import { envolvente, generarVoz } from "./voz.ts";

const COLA = 0.9; // Segundos que respira el vídeo tras la última palabra, si el guion no dice otra cosa.

const remotion = (...args: string[]) => {
  const r = spawnSync("npx", ["remotion", ...args], { stdio: "inherit" });
  if (r.status !== 0) throw new ErrorDeUso("Remotion no pudo renderizar (el motivo está justo encima).");
};

/** Iguala la sonoridad al nivel de Reels, TikTok y Shorts en dos pasadas, sin tocar la imagen. */
const masterizar = (entrada: string, salida: string, lufs: number) => {
  const filtro = `loudnorm=I=${lufs}:TP=-1.5:LRA=9`;
  const medir = spawnSync("ffmpeg", ["-hide_banner", "-i", entrada, "-vn", "-af", `${filtro}:print_format=json`, "-f", "null", "-"]);
  const texto = medir.stderr.toString();
  const m = JSON.parse(texto.slice(texto.lastIndexOf("{"), texto.lastIndexOf("}") + 1)) as Record<string, string>;
  const medido = `measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`;
  correr("ffmpeg", ["-y", "-v", "error", "-i", entrada, "-c:v", "copy", "-af", `${filtro}:${medido}:linear=true`, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", salida]);
};

/** Comprueba el archivo final contra el formato pedido. */
const comprobar = (mp4: string, duracion: number) => {
  const { streams } = JSON.parse(correr("ffprobe", ["-v", "error", "-show_streams", "-of", "json", mp4]).toString()) as {
    streams: { codec_type: string; codec_name: string; width: number; height: number; r_frame_rate: string; pix_fmt: string }[];
  };
  const v = streams.find((s) => s.codec_type === "video");
  const a = streams.find((s) => s.codec_type === "audio");
  const real = duracionDe(mp4);
  const bien =
    v?.codec_name === "h264" && v.width === ANCHO && v.height === ALTO && v.r_frame_rate === `${FPS}/1` &&
    v.pix_fmt === "yuv420p" && a?.codec_name === "aac" && Math.abs(real - duracion) < 0.2;
  if (!bien) throw new Error(`${mp4} no cumple el formato: ${JSON.stringify({ v, a, real, duracion })}`);
  console.log(`✓ ${mp4}: ${v.width}x${v.height}, ${FPS} fps, H.264 + AAC, ${real.toFixed(1)} s`);
};

await ejecutar(async () => {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: { "autorizar-gasto": { type: "string", default: "0" }, "sin-render": { type: "boolean", default: false } },
  });
  const slug = positionals[0]!;
  const guion = leerGuion(slug);
  const cfg = estudio();
  const limite = Number(values["autorizar-gasto"]);
  if (!Number.isFinite(limite)) throw new ErrorDeUso("--autorizar-gasto necesita un número en dólares, por ejemplo 3.50");
  const permitir = (usd: number, que: string) => {
    if (usd > limite)
      throw new ErrorDeUso(
        `${que} costaría unos ${usd.toFixed(2)} USD y el límite autorizado es ${limite.toFixed(2)}. ` +
          `Si te parece bien, repite con --autorizar-gasto ${(Math.ceil(usd * 10) / 10).toFixed(2)}`,
      );
  };

  if (guion.tomas.some((t) => t.avatar !== "oculto") && !existsSync(FOTO))
    throw new ErrorDeUso("Falta tu foto. Ejecuta: npm run avatar:preparar -- ruta/a/tu-foto.png");
  for (const t of guion.tomas)
    if (t.visual.tipo === "broll" && !existsSync(`public/${t.visual.src}`)) throw new ErrorDeUso(`Falta el B-roll public/${t.visual.src}`);

  // El coste total se comprueba antes de pagar nada, para no dejar un vídeo a medias.
  const voz = costeVoz(slug, guion);
  if (voz > 0) permitir(voz + costeAvatar(segundosEstimados(guion).avatar), "La voz y el avatar");

  console.log("1/4 Voz y sincronía");
  generarAudioBase();
  const { wav, oidas } = await generarVoz(slug, guion);
  const durVoz = duracionDe(wav);
  const palabras = alinear(guion, oidas, durVoz);
  const duracion = Math.ceil((palabras.at(-1)!.fin + (guion.cola ?? COLA)) * FPS) / FPS;
  const tomas = cortarTomas(guion, palabras, duracion);
  if (duracion < 30 || duracion > 50) console.warn(`  Aviso: dura ${duracion.toFixed(0)} s; lo habitual son 35-45 s.`);

  console.log("2/4 Avatar");
  const tramos = tramosDeAvatar(tomas);
  permitir(voz + costeAvatar(segundosPendientes(slug, wav, tramos)), "El avatar");
  const clips = await generarAvatar(slug, wav, tramos);
  if (clips.length === 0) console.log("  Se usa tu foto fija: sin movimiento de labios.");

  const planos = prepararPlanos(slug, guion);

  const propia = ["wav", "mp3", "m4a"].map((e) => `proyectos/${slug}/musica.${e}`).find((r) => existsSync(r));
  if (propia) copyFileSync(propia, `public/generado/${slug}/${basename(propia)}`);
  const musica = propia ? { ...cfg.musica, ...guion.musica, archivo: `generado/${slug}/${basename(propia)}` } : cfg.musica;

  const montaje: Montaje = {
    slug, duracion, tomas, palabras, clips,
    narracion: wav.replace("public/", ""),
    envolvente: envolvente(wav, FPS),
    hayFoto: existsSync(FOTO),
    portada: guion.portada,
    musica,
    planos,
    volumenEfectos: cfg.volumenEfectos,
  };
  writeFileSync(`public/generado/${slug}/montaje.json`, JSON.stringify(montaje));
  for (const t of tomas) console.log(`  ${t.ini.toFixed(1).padStart(5)} s  ${t.seccion.padEnd(11)}${t.texto}`);
  if (values["sin-render"]) return;

  console.log("3/4 Render");
  const dir = `salida/${slug}`;
  mkdirSync(dir, { recursive: true });
  const props = `--props=${JSON.stringify({ slug })}`;
  remotion("render", "Video", `${dir}/sin-masterizar.mp4`, props, "--log=warn");
  remotion("still", "Portada", `${dir}/portada.png`, props, "--log=warn");

  console.log("4/4 Sonido y comprobación");
  const final = `${dir}/${slug}.mp4`;
  masterizar(`${dir}/sin-masterizar.mp4`, final, cfg.sonoridadLUFS);
  comprobar(final, duracion);
  writeFileSync(`${dir}/instagram.txt`, `${guion.copy.texto}\n\n${guion.copy.hashtags.join(" ")}\n`);
});
