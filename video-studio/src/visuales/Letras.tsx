import { fitText } from "@remotion/layout-utils";
import { AbsoluteFill, interpolate } from "remotion";
import { useToma } from "../contexto.ts";
import { entrar, estiloTitular, marca, TITULAR } from "../estilo.ts";
import { ALTO, ANCHO, momentoDe, type Visual } from "../modelo.ts";

type Datos = Extract<Visual, { tipo: "letras" }>;
type PalabraGrande = Datos["palabras"][number];

const ALTURA_MAYUSCULA = 0.7; // Parte del cuerpo que ocupa una mayúscula en la tipografía de titular.
const MARGEN = 44;

/** Palabra estirada hasta llenar una banda del lienzo. Las letras suben una a una tras una máscara. */
const Gigante: React.FC<{ palabra: PalabraGrande; arriba: number; alto: number; entra: number; sale: number; tacha?: number }> = ({
  palabra, arriba, alto, entra, sale, tacha,
}) => {
  const { frame } = useToma();
  if (frame < entra || frame > sale + 6) return null;
  const ancho = ANCHO - MARGEN * 2;
  const { fontSize } = fitText({ text: palabra.texto, withinWidth: ancho, fontFamily: TITULAR, fontWeight: 900, letterSpacing: "-0.01em", textTransform: "uppercase" });
  const cuerpo = Math.min(fontSize, 620);
  const estirar = alto / (cuerpo * ALTURA_MAYUSCULA);
  const tilde = Math.max(6, alto * 0.27); // Sitio para los acentos de las mayúsculas por encima de la banda.
  const contorno = palabra.color === "contorno";
  const fuera = interpolate(frame, [sale, sale + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cola = interpolate(frame, [entra, entra + 90], [1, 1.035]);
  return (
    <div style={{ position: "absolute", left: 0, width: ANCHO, top: arriba, height: alto, opacity: 1 - fuera, transform: `translateY(${-fuera * 60}px) scale(${cola})` }}>
      <div style={{ position: "absolute", inset: `-${tilde}px 0 -6px`, overflow: "hidden" }}>
        <div
          style={{
            ...estiloTitular,
            position: "absolute",
            left: 0,
            right: 0,
            top: tilde + alto / 2,
            lineHeight: 1,
            height: cuerpo,
            marginTop: -cuerpo / 2,
            fontSize: cuerpo,
            textAlign: "center",
            whiteSpace: "pre",
            transform: `scaleY(${estirar})`,
            color: contorno ? "transparent" : marca[palabra.color as "crema" | "rojo"],
            WebkitTextStroke: contorno ? `4px ${marca.crema}` : undefined,
          }}
        >
          {[...palabra.texto].map((letra, i) => {
            const a = entrar(frame, entra + i * 1.2, 13);
            return (
              <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - a) * 105}%)` }}>
                {letra}
              </span>
            );
          })}
        </div>
      </div>
      {tacha === undefined ? null : (
        <div
          style={{
            position: "absolute",
            left: 10,
            right: 10,
            top: alto * 0.44,
            height: 46,
            background: marca.rojo,
            transform: `rotate(-3deg) scaleX(${entrar(frame, tacha, 9)})`,
            transformOrigin: "0 50%",
          }}
        />
      )}
    </div>
  );
};

/** Filas de texto perfilado que corren en sentidos opuestos por toda la pantalla. */
const Filas: React.FC<{ texto: string }> = ({ texto }) => {
  const { frame } = useToma();
  return (
    <AbsoluteFill style={{ opacity: 0.34 * entrar(frame, 0, 12), transform: "rotate(-6deg) scale(1.15)" }}>
      {Array.from({ length: 8 }, (_, i) => (
        <div
          key={i}
          style={{
            ...estiloTitular,
            position: "absolute",
            top: i * 245 - 20,
            left: -700,
            fontSize: 270,
            lineHeight: 0.9,
            whiteSpace: "pre",
            color: "transparent",
            WebkitTextStroke: `3px ${marca.crema}`,
            transform: `translateX(${(i % 2 ? 1 : -1) * frame * 5}px)`,
          }}
        >
          {`${texto}  `.repeat(12)}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** Luz que nace detrás de la persona. */
const Rayos: React.FC<{ desde: number }> = ({ desde }) => {
  const { frame } = useToma();
  const a = entrar(frame, desde, 18);
  const radio = "radial-gradient(circle at 50% 50%, black 8%, transparent 62%)";
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div
        style={{
          position: "absolute",
          left: ANCHO / 2 - 1400,
          top: ALTO * 0.3 - 1400,
          width: 2800,
          height: 2800,
          background: `repeating-conic-gradient(from ${frame * 0.35}deg, ${marca.crema}8c 0deg 5deg, transparent 5deg 15deg)`,
          maskImage: radio,
          WebkitMaskImage: radio,
          transform: `scale(${0.6 + 0.4 * a})`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(circle 780px at 50% 30%, ${marca.crema}a6, ${marca.crema}00)` }} />
    </AbsoluteFill>
  );
};

export const Letras: React.FC<Datos> = ({ palabras, modo, adorno, despejado, arriba, alto }) => {
  const { montaje, indice, duracion, aFrame } = useToma();
  const cuando = (p?: string) => {
    const t = momentoDe(montaje.palabras, indice, p);
    return t === undefined ? undefined : aFrame(t) - 2;
  };
  const entradas = palabras.map((p, i) => cuando(p.cuando) ?? Math.round((duracion * 0.75 * i) / palabras.length));
  const final = duracion + 60; // Aguanta hasta que la toma siguiente la tapa.
  const hueco = 26;
  const altoFila = modo === "apiladas" ? (alto - hueco * (palabras.length - 1)) / palabras.length : alto;
  const mascara = despejado ? `linear-gradient(to bottom, black ${arriba + alto - 160}px, transparent ${arriba + alto}px)` : undefined;
  return (
    <>
      <AbsoluteFill style={{ maskImage: mascara, WebkitMaskImage: mascara }}>
        {adorno === "filas" ? <Filas texto={palabras.at(-1)!.texto} /> : null}
        {adorno === "rayos" ? <Rayos desde={entradas[0]!} /> : null}
      </AbsoluteFill>
      {palabras.map((p, i) => (
        <Gigante
          key={i}
          palabra={p}
          arriba={modo === "apiladas" ? arriba + i * (altoFila + hueco) : arriba}
          alto={altoFila}
          entra={entradas[i]!}
          sale={modo === "una" ? (entradas[i + 1] ?? final) : final}
          tacha={cuando(p.tachar)}
        />
      ))}
    </>
  );
};
