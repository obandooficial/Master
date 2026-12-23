import { existsSync, readFileSync, renameSync } from "node:fs";
import type { ClipAvatar } from "../src/modelo.ts";
import { correr, duracionDe, ErrorDeUso, estudio, huella } from "./comun.ts";
import { fal } from "./proveedores/fal.ts";
import { heygen } from "./proveedores/heygen.ts";

export const FOTO = "public/avatar/avatar.png";
const FOTO_VERDE = "public/avatar/avatar-verde.png";

/** Quita el fondo verde y el reflejo verde del pelo. Deja un WebM con transparencia. */
export const quitarVerde = (entrada: string, salida: string) => {
  const tmp = salida.replace(/webm$/, "parcial.webm");
  correr("ffmpeg", [
    "-y", "-v", "error", "-i", entrada, "-an",
    "-vf", "fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,chromakey=0x00C83C:0.13:0.09,despill=type=green:mix=0.6:expand=0.1,format=yuva420p",
    "-c:v", "libvpx-vp9", "-crf", "24", "-b:v", "0", "-row-mt", "1", "-deadline", "realtime", "-cpu-used", "6", "-auto-alt-ref", "0",
    tmp,
  ]);
  renameSync(tmp, salida);
};

type Tramo = Omit<ClipAvatar, "src">;

const preparar = (slug: string, wav: string, tramos: Tramo[]) => {
  const { avatar } = estudio();
  const dir = `public/generado/${slug}`;
  if (avatar.proveedor === "manual") {
    const original = `proyectos/${slug}/avatar.mp4`;
    if (!existsSync(original)) throw new ErrorDeUso(`Falta ${original}: el vídeo del avatar leyendo toda la narración.`);
    return [{ ini: 0, fin: duracionDe(original), crudo: original, final: `${dir}/avatar-${huella(readFileSync(original))}.webm` }];
  }
  if (avatar.proveedor === "foto") return [];
  const base = [avatar.proveedor, JSON.stringify(avatar), readFileSync(FOTO_VERDE), readFileSync(wav)];
  return tramos.map((t) => {
    const clave = huella(...base, `${t.ini.toFixed(3)}-${t.fin.toFixed(3)}`);
    return { ...t, crudo: `${dir}/avatar-${clave}.mp4`, final: `${dir}/avatar-${clave}.webm` };
  });
};

/** Segundos de avatar que habría que pagar: los tramos visibles que aún no están generados. */
export const segundosPendientes = (slug: string, wav: string, tramos: Tramo[]) =>
  estudio().avatar.proveedor === "manual"
    ? 0
    : preparar(slug, wav, tramos)
        .filter((c) => !existsSync(c.crudo))
        .reduce((s, c) => s + c.fin - c.ini, 0);

export const generarAvatar = async (slug: string, wav: string, tramos: Tramo[]): Promise<ClipAvatar[]> => {
  const { avatar } = estudio();
  const generar = { heygen, fal }[avatar.proveedor as string];
  const clips: ClipAvatar[] = [];
  for (const c of preparar(slug, wav, tramos)) {
    if (generar && !existsSync(c.crudo)) {
      const audio = c.crudo.replace(/mp4$/, "mp3");
      correr("ffmpeg", ["-y", "-v", "error", "-ss", String(c.ini), "-t", String(c.fin - c.ini), "-i", wav, "-af", "apad=whole_dur=2", "-b:a", "192k", audio]);
      await generar(FOTO_VERDE, audio, c.crudo, avatar);
    }
    if (!existsSync(c.final)) quitarVerde(c.crudo, c.final);
    clips.push({ src: c.final.replace("public/", ""), ini: c.ini, fin: c.fin });
  }
  return clips;
};
