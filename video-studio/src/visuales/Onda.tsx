import { useToma } from "../contexto.ts";
import { FPS } from "../modelo.ts";

/** Forma de onda real de la narración, que avanza bajo un cabezal fijo. */
export const Barras: React.FC<{ alto: number; ancho: number; barras?: number }> = ({ alto, ancho, barras = 45 }) => {
  const { montaje, frame, toma, paleta } = useToma();
  const ahora = Math.round(toma.ini * FPS) + frame;
  const paso = 2;
  // Las barras se anclan al audio, no a la pantalla, para que se desplacen sin parpadear.
  const primera = Math.floor(ahora / paso) - Math.floor(barras / 2);
  const w = ancho / barras;
  return (
    <svg width={ancho} height={alto} style={{ display: "block", overflow: "hidden" }}>
      {Array.from({ length: barras + 2 }, (_, k) => {
        const n = primera + k;
        const nivel = montaje.envolvente[n * paso] ?? 0;
        const h = Math.max(w * 0.5, nivel ** 0.7 * alto);
        const x = (k - (ahora % paso) / paso) * w;
        return (
          <rect key={n} x={x + w * 0.2} y={(alto - h) / 2} width={w * 0.6} height={h} rx={w * 0.3}
            fill={n * paso <= ahora ? paleta.acento : paleta.tinta} opacity={n * paso <= ahora ? 1 : 0.35} />
        );
      })}
    </svg>
  );
};

export const Onda: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 400, width: 1080 }}>
    <Barras alto={620} ancho={1080} />
  </div>
);
