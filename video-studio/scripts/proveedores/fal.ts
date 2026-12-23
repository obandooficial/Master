import { readFileSync, writeFileSync } from "node:fs";
import { env, ErrorDeUso, type Estudio } from "../comun.ts";

const enLinea = (archivo: string, tipo: string) => `data:${tipo};base64,${readFileSync(archivo).toString("base64")}`;

const pedir = async <T>(url: string, init: RequestInit = {}) => {
  const r = await fetch(url, {
    ...init,
    headers: { authorization: `Key ${env("FAL_KEY")}`, "content-type": "application/json" },
  });
  if (!r.ok) throw new ErrorDeUso(`fal respondió ${r.status}: ${await r.text()}`);
  return (await r.json()) as T;
};

/** Foto + audio -> vídeo con labios sincronizados, con el modelo de fal elegido en estudio.json. */
export const fal = async (imagen: string, audio: string, salida: string, cfg: Estudio["avatar"]) => {
  const cola = await pedir<{ request_id: string; status_url: string; response_url: string }>(
    `https://queue.fal.run/${cfg.fal.modelo}`,
    {
      method: "POST",
      body: JSON.stringify({
        image_url: enLinea(imagen, "image/png"),
        audio_url: enLinea(audio, "audio/mpeg"),
        prompt: cfg.indicaciones,
      }),
    },
  );
  console.log(`  fal está generando la petición ${cola.request_id}`);
  for (let intento = 0; intento < 180; intento++) {
    await new Promise((ok) => setTimeout(ok, 10_000));
    const { status } = await pedir<{ status: string }>(cola.status_url);
    if (status !== "COMPLETED") continue;
    const { video } = await pedir<{ video: { url: string } }>(cola.response_url);
    const r = await fetch(video.url);
    if (!r.ok) throw new ErrorDeUso(`No se pudo descargar el vídeo de fal (${r.status}): ${video.url}`);
    writeFileSync(salida, Buffer.from(await r.arrayBuffer()));
    return;
  }
  throw new ErrorDeUso(`fal sigue trabajando tras 30 minutos. Petición ${cola.request_id}.`);
};
