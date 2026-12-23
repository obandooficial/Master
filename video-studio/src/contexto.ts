import { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import type { Paleta } from "./estilo.ts";
import { FPS, momentoDe, type Elemento, type Montaje } from "./modelo.ts";

type Datos = { montaje: Montaje; indice: number; paleta: Paleta };
export const ContextoToma = createContext<Datos | null>(null);

/** Datos y reloj de la toma en curso. Los fotogramas son relativos al inicio de la toma. */
export const useToma = () => {
  const datos = useContext(ContextoToma);
  if (!datos) throw new Error("useToma solo funciona dentro de una toma");
  const frame = useCurrentFrame();
  const { montaje, indice } = datos;
  const toma = montaje.tomas[indice]!;
  const aFrame = (segundo: number) => Math.round((segundo - toma.ini) * FPS);
  const duracion = aFrame(toma.fin);
  /** Fotograma en que entra cada elemento: con su palabra, o repartidos por la toma. */
  const entradas = (elementos: Elemento[]) =>
    elementos.map((e, i) => {
      const t = momentoDe(montaje.palabras, indice, e.cuando);
      return t === undefined ? Math.round((duracion * 0.7 * i) / elementos.length) : aFrame(t);
    });
  return {
    ...datos,
    toma,
    frame,
    duracion,
    aFrame,
    entradas,
    palabras: montaje.palabras.filter((p) => p.toma === indice),
  };
};
