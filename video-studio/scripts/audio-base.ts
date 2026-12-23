/**
 * Música y efectos propios, sintetizados aquí mismo: sin licencias, sin descargas y sin coste.
 * Para usar otra música, cambia "musica.archivo" en config/estudio.json.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const HZ = 48000;
const TAU = Math.PI * 2;
let semilla = 7;
const ruido = () => {
  semilla = (semilla * 16807) % 2147483647;
  return (semilla / 2147483647) * 2 - 1;
};
const pista = (seg: number) => new Float32Array(Math.round(seg * HZ));
const nota = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Suma un sonido; en la música la cola da la vuelta para que el bucle no se note. */
const poner = (dest: Float32Array, t: number, dur: number, vol: number, f: (t: number) => number, bucle = false) => {
  const i0 = Math.round(t * HZ);
  for (let i = 0; i < dur * HZ; i++) {
    const j = bucle ? (i0 + i) % dest.length : i0 + i;
    if (j < dest.length) dest[j]! += vol * f(i / HZ);
  }
};

const guardar = (nombre: string, x: Float32Array, pico: number) => {
  const max = x.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-6);
  const b = Buffer.alloc(44 + x.length * 2);
  b.write("RIFF", 0);
  b.writeUInt32LE(36 + x.length * 2, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(HZ, 24);
  b.writeUInt32LE(HZ * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round((v / max) * pico * 32767), 44 + i * 2));
  writeFileSync(`public/audio/${nombre}.wav`, b);
};

const filtroBajo = (x: Float32Array, corte: (i: number) => number) => {
  let y = 0;
  return x.map((v, i) => (y += (1 - Math.exp((-TAU * corte(i)) / HZ)) * (v - y)));
};

const bombo = (t: number) => Math.sin(TAU * (46 * t + 9 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 9);

const musica = () => {
  const negra = 60 / 94;
  const compas = negra * 4;
  const x = pista(compas * 8);
  const acordes = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 65]];
  for (let c = 0; c < 8; c++) {
    const acorde = acordes[c % 4]!;
    const t0 = c * compas;
    for (let n = 0; n < 4; n++) poner(x, t0 + n * negra, 0.4, 0.85, bombo, true);
    // Caja en 3-3-2, el pulso caribeño, muy atrás en la mezcla.
    for (const paso of [3, 6, 11, 14])
      poner(x, t0 + (paso * negra) / 4, 0.14, 0.2, (t) => (ruido() * 0.7 + Math.sin(TAU * 190 * t)) * Math.exp(-t * 34), true);
    for (let n = 0; n < 8; n++) poner(x, t0 + ((n + 0.5) * negra) / 2, 0.05, 0.05, (t) => ruido() * Math.exp(-t * 90), true);
    const bajo = nota(acorde[0]! - (acorde[0]! > 52 ? 24 : 12));
    for (const paso of [0, 3, 6, 10, 12])
      poner(x, t0 + (paso * negra) / 4, 0.34, 0.42, (t) => Math.tanh(1.8 * Math.sin(TAU * bajo * t)) * Math.min(1, t * 200) * Math.exp(-t * 6), true);
    for (const [k, m] of acorde.entries())
      for (const paso of [2, 8])
        poner(
          x, t0 + (paso * negra) / 4 + k * 0.012, 1.5, 0.09,
          (t) => Math.sin(TAU * nota(m) * t + 1.4 * Math.exp(-t * 5) * Math.sin(TAU * nota(m) * 2 * t)) * Math.min(1, t * 120) * Math.exp(-t * 2.6),
          true,
        );
  }
  guardar("musica", x, 0.8);
};

const fx = () => {
  let x = pista(0.9);
  poner(x, 0, 0.9, 1, (t) => bombo(t * 0.8) * 1.2 + ruido() * 0.35 * Math.exp(-t * 40));
  guardar("golpe", x, 0.9);

  x = pista(0.5);
  poner(x, 0, 0.5, 1, (t) => ruido() * Math.sin((Math.PI * t) / 0.5) ** 3);
  guardar("barrido", filtroBajo(x, (i) => 500 + 5500 * Math.sin((Math.PI * i) / x.length)), 0.6);

  x = pista(0.08);
  poner(x, 0, 0.08, 1, (t) => (ruido() * 0.6 + Math.sin(TAU * 2100 * t)) * Math.exp(-t * 110));
  guardar("clic", x, 0.5);

  x = pista(0.16);
  poner(x, 0, 0.16, 1, (t) => Math.sin(TAU * (380 * t + 1500 * t * t)) * Math.min(1, t * 300) * Math.exp(-t * 24));
  guardar("pop", x, 0.6);

  x = pista(1.2);
  poner(x, 0, 1.2, 1, (t) => (ruido() * 0.5 + 0.35 * Math.sin(TAU * (180 * t + 260 * t * t))) * (t / 1.2) ** 2.5);
  guardar("subida", filtroBajo(x, (i) => 800 + (6000 * i) / x.length), 0.55);
};

export const generarAudioBase = () => {
  if (existsSync("public/audio/subida.wav")) return;
  mkdirSync("public/audio", { recursive: true });
  musica();
  fx();
};
if (import.meta.url === pathToFileURL(process.argv[1]!).href) generarAudioBase();
