import { Img, staticFile } from "remotion";
import { useToma } from "../contexto.ts";
import { entrar, estiloTitular, marca } from "../estilo.ts";
import type { Elemento } from "../modelo.ts";
import { Barras } from "./Onda.tsx";

const Icono: React.FC<{ tipo: NonNullable<Elemento["icono"]>; alto: number }> = ({ tipo, alto }) => {
  const ancho = 400;
  if (tipo === "onda") return <Barras alto={alto * 0.7} ancho={ancho} barras={17} />;
  if (tipo === "color")
    return (
      <div style={{ display: "flex", width: ancho, height: alto }}>
        {[marca.negro, marca.crema, marca.rojo].map((c) => (
          <div key={c} style={{ flex: 1, background: c }} />
        ))}
      </div>
    );
  return (
    <div style={{ position: "relative", width: ancho, height: alto, overflow: "hidden", background: marca.rojo }}>
      <Img src={staticFile("avatar/avatar.png")} style={{ position: "absolute", width: 290, left: 55, top: -76 }} />
    </div>
  );
};

/** Dos o tres franjas que entran con su palabra. */
export const Tarjetas: React.FC<{ elementos: Elemento[] }> = ({ elementos }) => {
  const { frame, entradas, paleta } = useToma();
  const inicios = entradas(elementos);
  const alto = Math.min(290, (960 - 30 * (elementos.length - 1)) / elementos.length);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 230, height: 960, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 }}>
      {elementos.map((e, i) => {
        const a = entrar(frame, inicios[i]! - 3, 14);
        return (
          <div
            key={i}
            style={{
              height: alto,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              overflow: "hidden",
              borderRadius: 26,
              boxShadow: `inset 0 0 0 4px ${paleta.tinta}`,
              color: paleta.tinta,
              opacity: 0.3 + 0.7 * a,
              transform: `translateX(${(1 - a) * 70}px)`,
            }}
          >
            <div style={{ ...estiloTitular, fontSize: 150, paddingLeft: 44, whiteSpace: "nowrap" }}>{e.titulo}</div>
            {e.icono ? (
              <div style={{ clipPath: `inset(0 0 0 ${(1 - a) * 100}%)`, padding: 4, borderRadius: 26, overflow: "hidden" }}>
                <Icono tipo={e.icono} alto={alto - 8} />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
