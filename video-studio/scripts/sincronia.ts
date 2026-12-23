import { normalizar, separarPalabras, type ClipAvatar, type Guion, type Palabra } from "../src/modelo.ts";

export type Oida = { texto: string; ini: number; fin: number };

const parecido = (a: string, b: string) => {
  if (a === b) return 1;
  const fila = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = fila[0]!;
    fila[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const arriba = fila[j]!;
      fila[j] = Math.min(arriba + 1, fila[j - 1]! + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = arriba;
    }
  }
  return 1 - fila[b.length]! / Math.max(a.length, b.length);
};

/**
 * Casa las palabras del guion con las que se oyen en el audio. En pantalla siempre va el
 * texto del guion; el reconocimiento solo aporta los tiempos. Las palabras que no se
 * reconocen se reparten en el hueco entre sus vecinas.
 */
export const alinear = (guion: Guion, oidas: Oida[], duracion: number): Palabra[] => {
  const palabras = guion.tomas.flatMap((t, toma) => {
    const claves = new Set(t.destacar.map(normalizar));
    return separarPalabras(t.texto).map((texto) => ({ texto, toma, clave: claves.has(normalizar(texto)) }));
  });
  const a = palabras.map((p) => normalizar(p.texto));
  const validas = oidas.filter((o) => normalizar(o.texto) !== "");
  const b = validas.map((o) => normalizar(o.texto));

  const puntos = Array.from({ length: a.length + 1 }, () => new Float64Array(b.length + 1));
  const valor = (i: number, j: number) => {
    const s = parecido(a[i - 1]!, b[j - 1]!);
    return s >= 0.5 ? s : -1;
  };
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      puntos[i]![j] = Math.max(puntos[i - 1]![j]!, puntos[i]![j - 1]!, puntos[i - 1]![j - 1]! + valor(i, j));

  const pareja = new Array<Oida | undefined>(a.length);
  for (let i = a.length, j = b.length; i > 0 && j > 0; ) {
    const s = valor(i, j);
    if (s > 0 && puntos[i]![j] === puntos[i - 1]![j - 1]! + s) pareja[--i] = validas[--j];
    else if (puntos[i]![j] === puntos[i - 1]![j]) i--;
    else j--;
  }
  const casadas = pareja.filter(Boolean).length;
  if (casadas < a.length * 0.6)
    throw new Error(`Solo se reconocen ${casadas} de ${a.length} palabras: el audio no parece corresponder al guion.`);

  const salida: Palabra[] = palabras.map((p, i) => ({ ...p, ini: pareja[i]?.ini ?? -1, fin: pareja[i]?.fin ?? -1 }));
  for (let i = 0; i < salida.length; i++) {
    if (salida[i]!.ini >= 0) continue;
    let k = i;
    while (k < salida.length && salida[k]!.ini < 0) k++;
    const desde = i > 0 ? salida[i - 1]!.fin : 0;
    const hasta = Math.max(desde, k < salida.length ? salida[k]!.ini : duracion);
    const paso = (hasta - desde) / (k - i);
    for (let n = i; n < k; n++) {
      salida[n]!.ini = desde + paso * (n - i);
      salida[n]!.fin = desde + paso * (n - i + 1);
    }
  }
  return salida;
};

/** Convierte los tiempos por carácter de ElevenLabs en tiempos por palabra. */
export const palabrasDeCaracteres = (c: {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}): Oida[] => {
  const salida: Oida[] = [];
  let abierta: Oida | undefined;
  c.characters.forEach((letra, i) => {
    if (/\s/.test(letra)) {
      abierta = undefined;
      return;
    }
    if (!abierta) salida.push((abierta = { texto: "", ini: c.character_start_times_seconds[i]!, fin: 0 }));
    abierta.texto += letra;
    abierta.fin = c.character_end_times_seconds[i]!;
  });
  return salida;
};

/** Cada toma empieza un instante antes de su primera palabra y dura hasta la siguiente. */
export const cortarTomas = (guion: Guion, palabras: Palabra[], duracion: number) => {
  const inicios = guion.tomas.map((_, i) =>
    i === 0 ? 0 : Math.max(0, palabras.find((p) => p.toma === i)!.ini - 0.08),
  );
  return guion.tomas.map((t, i) => ({ ...t, ini: inicios[i]!, fin: inicios[i + 1] ?? duracion }));
};

/**
 * Tramos en que se ve el avatar. Solo se paga la animación de estos segundos.
 * Los huecos cortos se unen para no fragmentar la interpretación.
 */
export const tramosDeAvatar = (tomas: { avatar: string; ini: number; fin: number }[]) => {
  const tramos: Omit<ClipAvatar, "src">[] = [];
  for (const t of tomas) {
    if (t.avatar === "oculto") continue;
    const ultimo = tramos.at(-1);
    if (ultimo && t.ini - ultimo.fin < 1) ultimo.fin = t.fin;
    else tramos.push({ ini: t.ini, fin: t.fin });
  }
  return tramos;
};
