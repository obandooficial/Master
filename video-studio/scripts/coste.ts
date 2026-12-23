import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { separarPalabras, type Guion } from "../src/modelo.ts";
import { ejecutar, estudio, leerGuion, leerJson, textoCompleto } from "./comun.ts";
import { claveVoz, rutaVoz } from "./voz.ts";

type Precios = {
  consultado: string;
  voz: Record<string, { porMilCaracteres: number }>;
  avatar: Record<string, { porSegundo: number }>;
};
export const precios = () => leerJson<Precios>("config/precios.json");

export const costeVoz = (slug: string, guion: Guion) => {
  if (existsSync(rutaVoz(slug, claveVoz(slug, guion)).replace(/wav$/, "json"))) return 0;
  return (textoCompleto(guion).length / 1000) * precios().voz[estudio().voz.proveedor]!.porMilCaracteres;
};
export const costeAvatar = (segundos: number) => segundos * precios().avatar[estudio().avatar.proveedor]!.porSegundo;

/** Antes de tener la voz, la duración se calcula a 2,6 palabras por segundo. */
export const segundosEstimados = (guion: Guion) =>
  guion.tomas.reduce(
    (s, t) => {
      const d = separarPalabras(t.texto).length / 2.6;
      return { total: s.total + d, avatar: s.avatar + (t.avatar === "oculto" ? 0 : d) };
    },
    { total: 0, avatar: 0 },
  );

const main = async () => {
  const guion = leerGuion(process.argv[2]);
  const letras = textoCompleto(guion).length;
  const s = segundosEstimados(guion);
  const p = precios();
  const usd = (n: number) => `${n.toFixed(2)} USD`.padStart(10);
  console.log(`\n${guion.titulo}: unos ${s.total.toFixed(0)} s, ${s.avatar.toFixed(0)} s con avatar, ${letras} caracteres.`);
  console.log(`Precios consultados el ${p.consultado}, sin impuestos.\n\nVoz`);
  for (const [n, v] of Object.entries(p.voz)) console.log(`  ${n.padEnd(12)}${usd((letras / 1000) * v.porMilCaracteres)}`);
  console.log("Avatar (solo los segundos en que se ve)");
  for (const [n, v] of Object.entries(p.avatar)) console.log(`  ${n.padEnd(12)}${usd(s.avatar * v.porSegundo)}`);
  const e = estudio();
  console.log(`\nConfigurado ahora: voz "${e.voz.proveedor}" y avatar "${e.avatar.proveedor}".`);
};
if (import.meta.url === pathToFileURL(process.argv[1]!).href) await ejecutar(main);
