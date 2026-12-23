import { fitText } from "@remotion/layout-utils";
import { useToma } from "../contexto.ts";
import { entrar, estiloTitular, TITULAR } from "../estilo.ts";
import type { Elemento } from "../modelo.ts";

/** Palabras enormes apiladas; la que suena manda y las anteriores se apagan. */
export const Lista: React.FC<{ elementos: Elemento[] }> = ({ elementos }) => {
  const { frame, entradas, paleta } = useToma();
  const inicios = entradas(elementos);
  const activa = inicios.findLastIndex((f) => f <= frame);
  const cuerpo = Math.min(
    960 / (elementos.length * 0.9),
    ...elementos.map(
      (e) => fitText({ text: e.titulo, withinWidth: 920, fontFamily: TITULAR, fontWeight: 900, textTransform: "uppercase" }).fontSize,
    ),
  );
  return (
    <div style={{ ...estiloTitular, position: "absolute", left: 80, top: 230, height: 960, display: "flex", flexDirection: "column", justifyContent: "center", fontSize: cuerpo }}>
      {elementos.map((e, i) => {
        const a = entrar(frame, inicios[i]! - 2, 10);
        return (
          <div key={i} style={{ clipPath: "inset(-12% -10% 0 -10%)" }}>
            <div style={{ color: i === activa ? paleta.acento : paleta.tinta, opacity: i === activa ? 1 : 0.32, transform: `translateY(${(1 - a) * 135}%)` }}>
              {e.titulo}
            </div>
          </div>
        );
      })}
    </div>
  );
};
