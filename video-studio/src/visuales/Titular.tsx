import { fitText } from "@remotion/layout-utils";
import { useToma } from "../contexto.ts";
import { entrar, estiloTitular, TITULAR, type Paleta } from "../estilo.ts";
import { normalizar } from "../modelo.ts";

/** Bloque de líneas del mismo cuerpo. `avance` dice cuánto ha entrado cada palabra. */
export const BloqueTitular: React.FC<{
  lineas: string[];
  destacar: string[];
  paleta: Paleta;
  avance?: (palabra: number) => number;
  /** Cuerpo máximo de letra y alto disponible, en píxeles. */
  maximo?: { cuerpo: number; alto: number };
}> = ({ lineas, destacar, paleta, avance = () => 1, maximo = { cuerpo: 215, alto: 570 } }) => {
  const claves = new Set(destacar.map(normalizar));
  const cuerpo = Math.min(
    maximo.cuerpo,
    maximo.alto / (lineas.length * 0.86),
    ...lineas.map(
      (l) =>
        fitText({ text: l, withinWidth: 920, fontFamily: TITULAR, fontWeight: 900, letterSpacing: "-0.01em", textTransform: "uppercase" })
          .fontSize * 0.98,
    ),
  );
  let n = 0;
  return (
    <div style={{ ...estiloTitular, position: "absolute", left: 80, top: 210, fontSize: cuerpo, color: paleta.tinta }}>
      {lineas.map((linea, i) => (
        <div key={i} style={{ display: "flex", gap: "0.2em", whiteSpace: "nowrap" }}>
          {linea.split(/\s+/).map((p, k) => {
            const a = avance(n++);
            return (
              <span
                key={k}
                style={{
                  color: claves.has(normalizar(p)) ? paleta.acento : undefined,
                  opacity: Math.min(1, a * 3),
                  transform: `translateY(${(1 - a) * 45}px)`,
                }}
              >
                {p}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Titular gigante detrás del avatar: cada palabra entra cuando se oye. */
export const Titular: React.FC<{ lineas: string[] }> = ({ lineas }) => {
  const { palabras, frame, aFrame, paleta, toma } = useToma();
  return (
    <BloqueTitular
      lineas={lineas}
      destacar={toma.destacar}
      paleta={paleta}
      avance={(i) => entrar(frame, aFrame(palabras[Math.min(i, palabras.length - 1)]!.ini) - 2, 10)}
    />
  );
};
