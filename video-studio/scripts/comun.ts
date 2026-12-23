import { execFileSync, type ExecFileSyncOptions } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import marca from "../config/marca.json" with { type: "json" };
import { guionSchema, normalizar, separarPalabras, type Guion } from "../src/modelo.ts";

export { marca };
if (existsSync(".env")) process.loadEnvFile(".env");

export class ErrorDeUso extends Error {}

/** Los avisos previsibles se muestran en una línea; los fallos inesperados, con su traza. */
export const ejecutar = async (main: () => Promise<void>) => {
  try {
    await main();
  } catch (e) {
    console.error(e instanceof ErrorDeUso ? `\n✗ ${e.message}` : e);
    process.exit(1);
  }
};

export const leerJson = <T>(ruta: string) => JSON.parse(readFileSync(ruta, "utf8")) as T;
export const huella = (...partes: (string | Buffer)[]) => {
  const h = createHash("sha256");
  for (const p of partes) h.update(p).update("\0");
  return h.digest("hex").slice(0, 16);
};

export const env = (nombre: string) => {
  const v = process.env[nombre];
  if (!v) throw new ErrorDeUso(`Falta ${nombre} en el archivo .env (mira .env.example).`);
  return v;
};

export const correr = (cmd: string, args: string[], opciones: ExecFileSyncOptions = {}) =>
  execFileSync(cmd, args, { stdio: ["pipe", "pipe", "pipe"], maxBuffer: 1 << 28, ...opciones });

export const python = (script: string, args: string[], opciones: ExecFileSyncOptions = {}) => {
  if (!existsSync(".venv-local/bin/python") || !existsSync(".modelos"))
    throw new ErrorDeUso("Faltan las herramientas locales. Ejecuta: npm run instalar-local");
  return correr(".venv-local/bin/python", [join("herramientas", script), ...args], {
    stdio: ["pipe", "pipe", "inherit"],
    ...opciones,
  });
};

export const duracionDe = (archivo: string) =>
  Number(correr("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", archivo]).toString());

export type Proveedor = {
  voz: "local" | "elevenlabs" | "grabacion";
  avatar: "foto" | "manual" | "heygen" | "fal";
};
export type Estudio = {
  voz: { proveedor: Proveedor["voz"]; velocidadLocal: number; elevenlabs: { modelo: string; ajustes: object } };
  avatar: {
    proveedor: Proveedor["avatar"];
    indicaciones: string;
    heygen: { resolution: string; expressiveness: string };
    fal: { modelo: string };
  };
  musica: { archivo: string; volumen: number; volumenConVoz: number };
  volumenEfectos: number;
  sonoridadLUFS: number;
};
export const estudio = () => leerJson<Estudio>("config/estudio.json");

export const leerGuion = (slug: string | undefined): Guion => {
  const ruta = `proyectos/${slug}/guion.json`;
  if (!slug || !existsSync(ruta)) throw new ErrorDeUso(`No existe ${ruta}. Uso: npm run video -- <nombre-del-proyecto>`);
  const r = guionSchema.safeParse(leerJson(ruta));
  if (!r.success)
    throw new ErrorDeUso(`${ruta} no es válido:\n${r.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n")}`);
  // Una palabra mal escrita en "destacar" o "cuando" no daría error, solo un efecto que nunca llega.
  const fallos = r.data.tomas.flatMap((t, i) => {
    const dichas = new Set(separarPalabras(t.texto).map(normalizar));
    const v = t.visual;
    const citadas = [
      ...t.destacar,
      ...t.efectos.flatMap((e) => e.cuando ?? []),
      ...("elementos" in v ? v.elementos.flatMap((e) => e.cuando ?? []) : []),
      ...(v.tipo === "letras" ? v.palabras.flatMap((p) => [p.cuando ?? [], p.tachar ?? []].flat()) : []),
      ...(t.escena?.golpes ?? []),
    ];
    return citadas.filter((c) => !dichas.has(normalizar(c))).map((c) => `  toma ${i + 1}: "${c}" no se dice en el texto`);
  });
  if (fallos.length) throw new ErrorDeUso(`${ruta}:\n${fallos.join("\n")}`);
  return r.data;
};

export const textoCompleto = (g: Guion) => g.tomas.map((t) => t.texto.trim()).join(" ");
