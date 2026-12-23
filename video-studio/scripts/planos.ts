import { existsSync, mkdirSync, readFileSync, renameSync } from "node:fs";
import { FPS, type Guion, type Montaje } from "../src/modelo.ts";
import { correr, ErrorDeUso, huella, python } from "./comun.ts";

/** Pasa cada plano a 30 fps y saca la silueta de la persona, para poner letras entre ella y el fondo. */
export const prepararPlanos = (slug: string, guion: Guion): Montaje["planos"] => {
  const nombres = new Set(guion.tomas.flatMap((t) => t.escena?.plano ?? []));
  if (guion.portada.plano) nombres.add(guion.portada.plano.nombre);
  const dir = `public/generado/${slug}`;
  mkdirSync(dir, { recursive: true });
  return Object.fromEntries(
    [...nombres].map((nombre) => {
      const original = `proyectos/${slug}/planos/${nombre}.mp4`;
      if (!existsSync(original)) throw new ErrorDeUso(`Falta el plano ${original}`);
      const base = `${dir}/plano-${huella(readFileSync(original))}`;
      const fondo = `${base}.mp4`;
      const persona = `${base}.webm`;
      if (!existsSync(fondo)) {
        correr("ffmpeg", ["-y", "-v", "error", "-i", original, "-an", "-vf", `fps=${FPS},scale=1080:1920`, "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", `${base}.parcial.mp4`]);
        renameSync(`${base}.parcial.mp4`, fondo);
      }
      if (!existsSync(persona)) {
        console.log(`  Separando a la persona del plano "${nombre}"`);
        python("silueta.py", [original, `${base}.parcial.webm`]);
        renameSync(`${base}.parcial.webm`, persona);
      }
      return [nombre, { fondo: fondo.replace("public/", ""), persona: persona.replace("public/", "") }];
    }),
  );
};
