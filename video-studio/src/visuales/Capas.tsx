import { interpolate } from "remotion";
import { useToma } from "../contexto.ts";
import { entrar, estiloTitular, marca, type Paleta } from "../estilo.ts";
import type { Elemento } from "../modelo.ts";

const estilos = (p: Paleta) => [
  { background: marca.rojo, color: marca.crema },
  { background: p.tinta, color: p.fondo },
  { background: p.fondo, color: p.tinta, boxShadow: `inset 0 0 0 6px ${p.tinta}` },
];

/** Planchas en 3D que caen una sobre otra a medida que se nombran. */
export const Capas: React.FC<{ elementos: Elemento[] }> = ({ elementos }) => {
  const { frame, duracion, entradas, paleta } = useToma();
  const inicios = entradas(elementos);
  const giro = interpolate(frame, [0, duracion], [-34, -22]);
  const separacion = 150;
  return (
    <div style={{ position: "absolute", inset: "230px 0 auto 0", height: 960, perspective: 2200, perspectiveOrigin: "50% 30%" }}>
      <div style={{ position: "absolute", left: 200, top: 210, width: 680, height: 680, transformStyle: "preserve-3d", transform: `rotateX(58deg) rotateZ(${giro}deg)` }}>
        {elementos.map((e, i) => {
          const a = entrar(frame, inicios[i]! - 5, 16);
          const z = (i - (elementos.length - 1) / 2) * separacion + (1 - a) * 620;
          return (
            <div
              key={i}
              style={{
                ...estiloTitular,
                ...estilos(paleta)[i % 3],
                position: "absolute",
                inset: 0,
                borderRadius: 30,
                padding: "34px 40px",
                display: "flex",
                alignItems: "flex-end",
                fontSize: 150,
                opacity: Math.min(1, a * 2.5),
                transform: `translateZ(${z}px)`,
              }}
            >
              {e.titulo}
            </div>
          );
        })}
      </div>
    </div>
  );
};
