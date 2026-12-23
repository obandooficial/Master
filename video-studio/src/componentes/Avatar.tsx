import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { useToma } from "../contexto.ts";
import { marca } from "../estilo.ts";
import { ALTO, ANCHO, FPS, type ClipAvatar } from "../modelo.ts";

export const LienzoAvatar: React.FC<{ clips?: ClipAvatar[]; ini?: number; fin?: number }> = ({
  clips = [],
  ini = 0,
  fin = 0,
}) => {
  const visibles = clips.filter((c) => c.fin > ini && c.ini < fin);
  if (visibles.length === 0)
    return <Img src={staticFile("avatar/avatar.png")} style={{ width: ANCHO, height: ALTO, display: "block" }} />;
  return visibles.map((c) => {
    // El clip puede haber empezado en una toma anterior: se retoma por donde iba.
    const desfase = Math.round((ini - c.ini) * FPS);
    return (
      <Sequence key={c.src} from={Math.max(0, -desfase)} layout="none">
        <OffthreadVideo
          muted
          transparent
          src={staticFile(c.src)}
          trimBefore={Math.max(0, desfase)}
          style={{ width: ANCHO, height: ALTO, display: "block" }}
        />
      </Sequence>
    );
  });
};

/** Halo que separa el pelo y la ropa negros del fondo negro. */
const Halo: React.FC<{ y: number }> = ({ y }) => (
  <AbsoluteFill
    style={{ background: `radial-gradient(circle 760px at 50% ${y}px, ${marca.rojo}73, ${marca.rojo}00 100%)` }}
  />
);

/**
 * Tres encuadres del mismo lienzo: `completo` deja sitio arriba si hay titular, `cerca`
 * aprieta sobre la cara y `medio` mete el avatar en una tarjeta bajo el recurso visual.
 */
export const Avatar: React.FC = () => {
  const { toma, montaje, frame, duracion, indice, paleta } = useToma();
  if (toma.avatar === "oculto") return null;
  const acercar = interpolate(frame, [0, duracion], indice % 2 ? [1.045, 1] : [1, 1.045]);
  const lienzo = <LienzoAvatar clips={montaje.clips} ini={toma.ini} fin={toma.fin} />;

  if (toma.avatar === "medio") {
    const escala = 0.6;
    const alto = 950; // Acaba dentro de la camiseta, antes del borde del lienzo.
    return (
      <div style={{ position: "absolute", left: 220, top: 740, width: 640, height: alto, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: "110px 0 0 0", background: paleta.acento }} />
        <div
          style={{
            position: "absolute",
            left: (640 - ANCHO * escala) / 2,
            top: -330 * escala + 8,
            transformOrigin: `${(ANCHO * escala) / 2}px ${ALTO * escala}px`,
            transform: `scale(${acercar})`,
          }}
        >
          <div style={{ transform: `scale(${escala})`, transformOrigin: "0 0", width: ANCHO, height: ALTO }}>{lienzo}</div>
        </div>
      </div>
    );
  }

  const conTitular = toma.visual.tipo === "titular";
  const y = conTitular ? 415 : 0;
  const escala = toma.avatar === "cerca" ? acercar * 1.06 : acercar;
  return (
    <>
      {toma.fondo === "negro" ? <Halo y={800 + y} /> : null}
      <AbsoluteFill style={{ transform: `translateY(${y}px) scale(${escala})`, transformOrigin: "50% 60%" }}>
        {lienzo}
      </AbsoluteFill>
    </>
  );
};
