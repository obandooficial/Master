import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { marca } from "../estilo.ts";
import { FPS } from "../modelo.ts";
import type { DatosTrailer, Titular } from "./modelo.ts";

export const CINE = "Anton";

const base = {
  position: "absolute",
  left: 0,
  right: 0,
  textAlign: "center",
  fontFamily: CINE,
  lineHeight: 1.08,
  whiteSpace: "nowrap",
  color: marca.crema,
  textShadow: "0 3px 22px rgba(0,0,0,0.85), 0 0 60px rgba(0,0,0,0.6)",
} as const;

const limites = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const avance = (t: number, ini: number, dur: number) =>
  interpolate(t, [ini, ini + dur], [0, 1], { ...limites, easing: Easing.bezier(0.16, 1, 0.3, 1) });

/** Pinta en rojo lo que va entre asteriscos. */
export const Color: React.FC<{ children: string }> = ({ children }) => (
  <>
    {children.split("*").map((parte, i) => (
      <span key={i} style={i % 2 ? { color: marca.rojo } : undefined}>
        {parte}
      </span>
    ))}
  </>
);

const Escribir: React.FC<{ titular: Titular; t: number }> = ({ titular, t }) => {
  const { texto, tam, ini } = titular.lineas[0]!;
  const total = texto.replaceAll("*", "").length;
  const escritas = Math.floor((t - ini) * 24);
  const borradas = titular.borrar === undefined ? 0 : Math.max(0, Math.floor((t - titular.borrar) * 34));
  let quedan = Math.max(0, Math.min(total, escritas) - borradas);
  const visible = texto
    .split("*")
    .map((parte) => {
      const trozo = parte.slice(0, quedan);
      quedan -= trozo.length;
      return trozo;
    })
    .join("*");
  const quieto = escritas > total && borradas === 0;
  return (
    <div style={{ ...base, top: titular.y, fontSize: tam }}>
      <Color>{visible}</Color>
      <span
        style={{
          display: "inline-block",
          width: 7,
          height: "0.86em",
          marginLeft: 14,
          verticalAlign: "-0.1em",
          background: marca.rojo,
          opacity: quieto && (t * 2) % 1 > 0.5 ? 0 : 1,
        }}
      />
    </div>
  );
};

const Impacto: React.FC<{ titular: Titular; t: number }> = ({ titular, t }) => {
  const salida = avance(t, titular.fin - 0.14, 0.14);
  return (
    <div style={{ ...base, top: titular.y, opacity: 1 - salida }}>
      {titular.lineas.map((l, i) => {
        const a = avance(t, l.ini - 0.04, 0.3);
        const vida = Math.max(0, t - l.ini);
        return (
          <div
            key={i}
            style={{
              fontSize: l.tam,
              // Hueco para las tildes de la segunda línea.
              marginTop: i ? 14 : 0,
              opacity: Math.min(1, a * 1.6),
              transform: `scale(${1.32 - 0.32 * a + vida * 0.012})`,
              letterSpacing: `${0.09 * (1 - a) + 0.005}em`,
              filter: a < 0.98 ? `blur(${(1 - a) * 12}px)` : undefined,
            }}
          >
            <Color>{l.texto}</Color>
          </div>
        );
      })}
    </div>
  );
};

export const Textos: React.FC<{ datos: DatosTrailer }> = ({ datos }) => {
  const t = useCurrentFrame() / FPS;
  const activo = <T extends { ini: number; fin: number }>(x: T) => t >= x.ini - 0.04 && t < x.fin;
  const titulares = datos.titulares.filter(activo);
  const subtitulos = datos.subtitulos.filter((s) => t >= s.ini && t < s.fin);
  return (
    <AbsoluteFill>
      {titulares.map((x) =>
        x.tipo === "escribir" ? <Escribir key={x.ini} titular={x} t={t} /> : <Impacto key={x.ini} titular={x} t={t} />,
      )}
      {subtitulos.map((s) => {
        const a = avance(t, s.ini, 0.2);
        return (
          <div
            key={s.ini}
            style={{
              ...base,
              top: 1470,
              fontSize: 100,
              opacity: 0.3 + 0.7 * a,
              transform: `translateY(${(1 - a) * 16}px) scale(${0.96 + 0.04 * a})`,
            }}
          >
            <Color>{s.texto}</Color>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
