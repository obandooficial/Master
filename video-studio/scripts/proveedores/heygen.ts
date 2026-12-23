import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { env, ErrorDeUso, type Estudio } from "../comun.ts";

const API = "https://api.heygen.com/v3";

const pedir = async <T>(ruta: string, init: RequestInit = {}) => {
  const r = await fetch(API + ruta, { ...init, headers: { "x-api-key": env("HEYGEN_API_KEY"), ...init.headers } });
  if (!r.ok) throw new ErrorDeUso(`HeyGen respondió ${r.status}: ${await r.text()}`);
  return ((await r.json()) as { data: T }).data;
};

const subir = async (archivo: string, tipo: string) => {
  const form = new FormData();
  form.append("file", new Blob([readFileSync(archivo)], { type: tipo }), basename(archivo));
  return (await pedir<{ asset_id: string }>("/assets", { method: "POST", body: form })).asset_id;
};

/** Foto + audio -> vídeo con labios sincronizados. */
export const heygen = async (imagen: string, audio: string, salida: string, cfg: Estudio["avatar"]) => {
  const { video_id } = await pedir<{ video_id: string }>("/videos", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      type: "image",
      image: { type: "asset_id", asset_id: await subir(imagen, "image/png") },
      audio_asset_id: await subir(audio, "audio/mpeg"),
      aspect_ratio: "9:16",
      motion_prompt: cfg.indicaciones,
      ...cfg.heygen,
    }),
  });
  // Se anota el id para poder recuperar un vídeo ya pagado si la espera se interrumpe.
  console.log(`  HeyGen está generando el vídeo ${video_id}`);
  for (let intento = 0; intento < 180; intento++) {
    await new Promise((ok) => setTimeout(ok, 10_000));
    const v = await pedir<{ status: string; video_url?: string; failure_message?: string }>(`/videos/${video_id}`);
    if (v.status === "failed") throw new ErrorDeUso(`HeyGen no pudo generar el avatar: ${v.failure_message}`);
    if (v.status === "completed" && v.video_url) {
      const r = await fetch(v.video_url);
      if (!r.ok) throw new ErrorDeUso(`No se pudo descargar el vídeo ${video_id} de HeyGen (${r.status}).`);
      writeFileSync(salida, Buffer.from(await r.arrayBuffer()));
      return;
    }
  }
  throw new ErrorDeUso(`HeyGen sigue trabajando tras 30 minutos. Búscalo en tu panel con el id ${video_id}.`);
};
