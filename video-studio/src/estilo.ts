import { loadFont } from "@remotion/fonts";
import titular from "@fontsource/sofia-sans-extra-condensed/files/sofia-sans-extra-condensed-latin-900-normal.woff2";
import texto from "@fontsource/sofia-sans-condensed/files/sofia-sans-condensed-latin-700-normal.woff2";
import cine from "@fontsource/anton/files/anton-latin-400-normal.woff2";
import { Easing, interpolate } from "remotion";
import marca from "../config/marca.json";
import type { Toma } from "./modelo.ts";

export { marca };
export const TITULAR = "Marca Titular";
export const TEXTO = "Marca Texto";

export const fuentes = Promise.all([
  loadFont({ family: TITULAR, url: titular, weight: "900" }),
  loadFont({ family: TEXTO, url: texto, weight: "700" }),
  loadFont({ family: "Anton", url: cine, weight: "400" }),
]);

export type Paleta = { fondo: string; tinta: string; acento: string };
export const paletas: Record<Toma["fondo"], Paleta> = {
  crema: { fondo: marca.crema, tinta: marca.negro, acento: marca.rojo },
  negro: { fondo: marca.negro, tinta: marca.crema, acento: marca.rojo },
  rojo: { fondo: marca.rojo, tinta: marca.negro, acento: marca.crema },
};

export const estiloTitular = {
  fontFamily: TITULAR,
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "-0.01em",
  lineHeight: 0.86,
} as const;

const salida = Easing.bezier(0.16, 1, 0.3, 1);

/** Avance de 0 a 1 que arranca en `desde` y frena con suavidad. */
export const entrar = (frame: number, desde: number, duracion = 14) =>
  interpolate(frame, [desde, desde + duracion], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: salida,
  });
